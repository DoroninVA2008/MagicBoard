import React, { type FC, useState, useEffect, useRef } from 'react'
import { View, TouchableOpacity, Text } from 'react-native'
import { MusicSlider } from '@/views/music-slider'
import type { PlayerButtonProps } from '@/widgets/playton/types'
import { styles } from '@/widgets/playton/styles'
import Inactiveplayer from '#/images/in_active-player.svg'
import Activeplayer from '#/images/active-player.svg'

export const PlayerButton: FC<PlayerButtonProps> = ({
  taleId = 0,
  audioUrl,
  routePoints = [],
  onCommand,
  onCoordinates,
  isPlaying = false,
}) => {
  const [localPlaying, setLocalPlaying] = useState<boolean>(isPlaying)
  const [currentTime, setCurrentTime] = useState<number>(0)
  const [totalDuration, setTotalDuration] = useState<number>(1000)

  const sentTimestampsRef = useRef<Set<number>>(new Set())
  const isFinishedRef = useRef<boolean>(false)

  useEffect(() => {
    setLocalPlaying(isPlaying)
  }, [isPlaying])

  useEffect(() => {
    sentTimestampsRef.current.clear()
    isFinishedRef.current = false
    setCurrentTime(0)
  }, [taleId])

  useEffect(() => {
    if (!localPlaying || !routePoints.length) return

    routePoints.forEach((point) => {
      const pointTimeMs = point.t > 0 && point.t < 1000 ? point.t * 1000 : point.t

      if (currentTime >= pointTimeMs && !sentTimestampsRef.current.has(point.t)) {
        sentTimestampsRef.current.add(point.t)
        console.log(`[Route -> Board] t=${pointTimeMs / 1000}s (${point.event ?? ''}) -> MOVE,${point.x},${point.y}`)
        onCoordinates?.(point.x, point.y)
      }
    })
  }, [currentTime, localPlaying, routePoints, onCoordinates])

  const handlePress = () => {
    const next = !localPlaying
    setLocalPlaying(next)
    if (next) {
      isFinishedRef.current = false
      onCommand?.('START')
    } else {
      onCommand?.('PAUSE')
    }
  }

  const handleProgress = (ms: number) => {
    // Если перемотали назад — разрешаем повторную отправку точек после нового времени
    if (ms < currentTime) {
      isFinishedRef.current = false
      sentTimestampsRef.current.forEach((t) => {
        const tMs = t > 0 && t < 1000 ? t * 1000 : t
        if (tMs > ms) sentTimestampsRef.current.delete(t)
      })
    }

    setCurrentTime(ms)

    // По завершении аудио отправляем STOP один раз
    if (totalDuration > 1000 && ms >= totalDuration - 150 && localPlaying && !isFinishedRef.current) {
      isFinishedRef.current = true
      setLocalPlaying(false)
      onCommand?.('STOP')
    }
  }

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = Math.floor(sec % 60)
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  return (
    <View>
      <TouchableOpacity
        accessibilityRole="button"
        style={{ marginHorizontal: 'auto' }}
        onPress={handlePress}
      >
        {localPlaying ? <Activeplayer /> : <Inactiveplayer />}
      </TouchableOpacity>

      <View style={styles.container}>
        <MusicSlider
          taleId={taleId}
          audioUrl={audioUrl}
          isActive={localPlaying}
          duration={totalDuration}
          onProgressChange={handleProgress}
          onDurationChange={(dur) => setTotalDuration(dur)}
        />

        <Text style={styles.timeText}>
          {formatTime(currentTime / 1000)} / {formatTime(totalDuration / 1000)}
        </Text>
      </View>
    </View>
  )
}