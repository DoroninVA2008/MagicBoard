import React, { type FC } from 'react'
import { Image, Text, View } from 'react-native'
import { COLORS } from '@/constant'
import { styles } from '@/views/tale/ui/styles'
import type { ITaleListProps } from '@/views/tale/ui'

export const Tale: React.FC<ITaleListProps> = ({ inDev, imageUrl, name, author }) => {
    return (
        <View style={styles.container}>
            <Text
                style={{flex: 1, width: '100%', color: COLORS.TEXT}}>
                {inDev}
            </Text>
            <Image
                source={{ uri: imageUrl }}
                style={styles.image}
            />
            <Text
                style={{flex: 1, width: '100%', color: COLORS.TEXT}}>
                {name}
            </Text>
            <Text
                style={{width: '100%', color: COLORS.AUTOR_TEXT}}>
                {author}
            </Text>
        </View>
    )
}