import React, { type FC, useState, useEffect, useRef } from 'react'
import { View, TouchableOpacity, Text } from 'react-native'
import { MusicSlider } from '@/views/music-slider'
import type { BleCommand } from '@/features/ble'
import type { PlayerButtonProps } from '@/widgets/playton'
import { styles } from '@/widgets/playton/styles'
import Inactiveplayer from '#/images/in_active-player.svg'
import Activeplayer from '#/images/active-player.svg'

export const PlayerButton: FC<PlayerButtonProps> = ({
  taleId = 0,
  audioUrl,
  routePoints = [],
  onCommand,
  onSeek,
  isPlaying = false,
}) => {
  const [localPlaying, setLocalPlaying] = useState<boolean>(isPlaying)
  const [currentTime, setCurrentTime] = useState<number>(0)
  const [totalDuration, setTotalDuration] = useState<number>(1000)

  const sentTimestampsRef = useRef<Set<number>>(new Set())

  useEffect(() => {
    setLocalPlaying(isPlaying)
  }, [isPlaying])

  useEffect(() => {
    sentTimestampsRef.current.clear()
    setCurrentTime(0)
  }, [taleId])

  useEffect(() => {
    if (!localPlaying || !routePoints.length) return

    routePoints.forEach((point) => {
      // На бэке point.t приходит в секундах (0, 5, 10...), а currentTime — в миллисекундах
      const pointTimeMs = point.t * 1000

      if (currentTime >= pointTimeMs && !sentTimestampsRef.current.has(point.t)) {
        sentTimestampsRef.current.add(point.t)
        const payload = `${point.x},${point.y}\n` as BleCommand
        console.log(`[Route -> Arduino] t=${point.t}s (${point.event}) -> ${payload.trim()}`)
        onCommand?.(payload)
      }
    })
  }, [currentTime, localPlaying, routePoints, onCommand])

  const handlePress = () => {
    const next = !localPlaying
    setLocalPlaying(next)
    onCommand?.(next ? 'START' : 'PAUSE')
  }

  const handleProgress = (ms: number) => {
    const isManualSeek = Math.abs(ms - currentTime) > 1500

    // Если перемотали назад — разрешаем повторную отправку точек после нового времени
    if (ms < currentTime) {
      sentTimestampsRef.current.forEach((t) => {
        if (t * 1000 > ms) sentTimestampsRef.current.delete(t)
      })
    }

    // Отправляем SEEK по BLE/USB только при ручной перемотке, а не на каждый тик таймера
    if (isManualSeek) {
      onSeek?.(ms)
    }

    setCurrentTime(ms)
  }

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = Math.floor(sec % 60)
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  return (
    <View>
      <TouchableOpacity style={{ marginHorizontal: 'auto' }} onPress={handlePress}>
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