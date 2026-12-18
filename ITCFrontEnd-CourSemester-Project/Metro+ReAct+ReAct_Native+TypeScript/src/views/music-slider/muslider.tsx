import { type FC, useRef, useEffect, useMemo, useCallback } from 'react'
import { View, Animated } from 'react-native'
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio'
import type { MusicSliderProps } from '@/views/music-slider/types'
import { styles } from '@/views/music-slider/styles'

const localAudioSource = require('#/audios/AllMagicTale.m4a')
const SLIDER_WIDTH = 300
const THUMB_SIZE = 20

// Резервные длительности сказок (в мс) на случай, если аудио ещё грузится или отсутствует
const FALLBACK_DURATIONS: Record<number, number> = {
  1: 350000, // Красная Шапочка (~5:50)
  2: 265000, // Винни-Пух (~4:25)
  3: 295000, // Золотой ключик (~4:55)
}

const LOCAL_AUDIOS: Record<number, number | null> = {
  1: localAudioSource,
  2: null,
  3: null,
}

export const MusicSlider: FC<MusicSliderProps> = ({
  taleId = 0,
  audioUrl,
  isActive,
  duration = 350000,
  initialProgress = 0,
  onProgressChange,
  onDurationChange,
}) => {
  const animatedValue = useRef(new Animated.Value(initialProgress)).current
  const isDragging = useRef(false)
  const isSeeking = useRef(false)

  const progressRef = useRef(initialProgress)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const isActiveRef = useRef(isActive)

  useEffect(() => {
    isActiveRef.current = isActive
  }, [isActive])

  const resolvedSource = useMemo(() => {
    if (audioUrl && /^https?:\/\/.+/.test(audioUrl.trim())) {
      return { uri: audioUrl.trim() }
    }
    return LOCAL_AUDIOS[taleId] ?? null
  }, [audioUrl, taleId])

  const player = useAudioPlayer(resolvedSource)
  const status = useAudioPlayerStatus(player)

  const hasAudio = taleId > 0 && Boolean(resolvedSource)
  const fallbackMs = FALLBACK_DURATIONS[taleId] ?? (duration > 1000 ? duration : 350000)

  const actualDuration =
    hasAudio && status.duration > 0 ? status.duration * 1000 : fallbackMs

  useEffect(() => {
    onDurationChange?.(actualDuration)
  }, [actualDuration, onDurationChange])

  // Сброс прогресса при смене сказки
  useEffect(() => {
    animatedValue.setValue(0)
    progressRef.current = 0
  }, [taleId, animatedValue])

  // Управление воспроизведением и паузой аудио
  useEffect(() => {
    if (!hasAudio) return
    if (isActive) {
      player.play()
    } else {
      player.pause()
    }
  }, [isActive, hasAudio, player])

  // Плавное обновление ползунка и времени каждые 100 мс пока идёт воспроизведение
  const startProgressLoop = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    if (!isActiveRef.current) return

    const startTime = Date.now() - progressRef.current * actualDuration

    intervalRef.current = setInterval(() => {
      if (isDragging.current || !isActiveRef.current) return

      // Если аудиоплеер отдаёт живое время — берём его, иначе считаем по таймеру
      if (hasAudio && player.duration > 0 && player.currentTime >= 0) {
        const currentMs = player.currentTime * 1000
        const totalMs = player.duration * 1000
        const ratio = Math.min(1, currentMs / totalMs)

        animatedValue.setValue(ratio)
        progressRef.current = ratio
        onProgressChange?.(currentMs)

        if (ratio >= 1 && intervalRef.current) {
          clearInterval(intervalRef.current)
        }
        return
      }

      // Резервный таймер (если аудио ещё буферизуется или у сказки нет аудиофайла)
      const elapsed = Date.now() - startTime
      const nextRatio = Math.min(1, elapsed / actualDuration)

      animatedValue.setValue(nextRatio)
      progressRef.current = nextRatio
      onProgressChange?.(nextRatio * actualDuration)

      if (nextRatio >= 1 && intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }, 100)
  }, [hasAudio, player, actualDuration, animatedValue, onProgressChange])

  useEffect(() => {
    if (isActive) {
      startProgressLoop()
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isActive, actualDuration, startProgressLoop])

  const RANGE = [0, 1]

  const thumbPosition = animatedValue.interpolate({
    inputRange: RANGE,
    outputRange: [0, SLIDER_WIDTH - THUMB_SIZE],
  })

  return (
    <View style={styles.container}>
      <View style={styles.sliderTrack}>
        <View style={styles.trackBg} />
        <Animated.View
          style={[
            styles.progressBar,
            {
              width: animatedValue.interpolate({
                inputRange: RANGE,
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
        <Animated.View
          style={[styles.thumb, { transform: [{ translateX: thumbPosition }] }]}
        />
      </View>
    </View>
  )
}