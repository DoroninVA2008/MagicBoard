import React, { type FC, useRef, useEffect, useState, useMemo, useCallback } from 'react'
import { View, Animated } from 'react-native'
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio'
import type { MusicSliderProps } from '@/views/music-slider/types'
import { styles } from '@/views/music-slider/styles'

const localAudioSource = require('#/audios/AllMagicTale.m4a')
const SLIDER_WIDTH = 300
const THUMB_SIZE = 20

export const MusicSlider: React.FC<MusicSliderProps> = ({
  taleId = 0,
  audioUrl,
  isActive,
  duration = 1000,
  initialProgress = 0,
  onProgressChange,
  onDurationChange,
}) => {
  const animatedValue = useRef(new Animated.Value(initialProgress)).current
  const isDragging = useRef(false)
  const isSeeking = useRef(false)

  const progressRef = useRef(initialProgress)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const setSliderPageX = useState(0)

  const isActiveRef = useRef(isActive)
  
  useEffect(() => {
    isActiveRef.current = isActive
  }, [isActive])

  // Выбираем источник: сетевой audio_url с бэка или локальный трек с телефона
  const resolvedSource = useMemo(() => {
    if (audioUrl && /^https?:\/\/.+/.test(audioUrl.trim())) {
      return { uri: audioUrl.trim() }
    }
    return localAudioSource
  }, [audioUrl])

  const player = useAudioPlayer(resolvedSource)
  const status = useAudioPlayerStatus(player)

  const hasAudio = taleId > 0 && Boolean(resolvedSource)
  const actualDuration =
    hasAudio && status.duration > 0 ? status.duration * 1000 : duration

  useEffect(() => {
    onDurationChange?.(actualDuration)
  }, [actualDuration, onDurationChange])

  // Сброс прогресса при смене сказки
  useEffect(() => {
    animatedValue.setValue(0)
    progressRef.current = 0
  }, [taleId, animatedValue])

  useEffect(() => {
    if (!hasAudio) return
    if (isActive) {
      player.play()
    } else {
      player.pause()
    }
  }, [isActive, hasAudio, player])

  useEffect(() => {
    if (!hasAudio || isDragging.current || isSeeking.current) return

    if (status.duration > 0) {
      const ratio = status.currentTime / status.duration
      animatedValue.setValue(ratio)
      progressRef.current = ratio
      onProgressChange?.(status.currentTime * 1000)
    }
  }, [status.currentTime, status.duration, hasAudio, onProgressChange, animatedValue])

  const startTimer = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    if (!isActiveRef.current || hasAudio) return

    const startTime = Date.now() - progressRef.current * actualDuration

    intervalRef.current = setInterval(() => {
      if (isDragging.current || !isActiveRef.current) return

      const elapsed = Date.now() - startTime
      const nextRatio = Math.min(1, elapsed / actualDuration)

      animatedValue.setValue(nextRatio)
      progressRef.current = nextRatio
      onProgressChange?.(nextRatio * actualDuration)

      if (nextRatio >= 1 && intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }, 100)
  }, [hasAudio, actualDuration, animatedValue, onProgressChange])

  useEffect(() => {
    if (isActive && !hasAudio) {
      startTimer()
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isActive, actualDuration, hasAudio, startTimer])

  const RANGE = [0, 1]

  const thumbPosition = animatedValue.interpolate({
    inputRange: RANGE,
    outputRange: [0, SLIDER_WIDTH - THUMB_SIZE],
  })

  return (
    <View style={styles.container}>
      <View
        style={styles.sliderTrack}
        onLayout={(event) => {
          setSliderPageX(event.nativeEvent.layout.x)
        }}
      >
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