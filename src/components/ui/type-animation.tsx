'use client'

import { useState, useEffect } from 'react'

interface TypeAnimationProps {
  sequences: (string | number)[]
  speed?: number
  repeat?: number
  className?: string
}

export function TypeAnimation({ sequences, speed = 50, repeat = 0, className }: TypeAnimationProps) {
  const [displayText, setDisplayText] = useState('')
  const [isTyping, setIsTyping] = useState(true)
  const [sequenceIndex, setSequenceIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [repeatCount, setRepeatCount] = useState(0)

  useEffect(() => {
    if (sequenceIndex >= sequences.length) {
      if (repeat === 0 || (repeat > 0 && repeatCount < repeat)) {
        setSequenceIndex(0)
        setRepeatCount(prev => prev + 1)
        return
      }
      return
    }

    const currentItem = sequences[sequenceIndex]

    if (typeof currentItem === 'number') {
      // It's a delay
      const timer = setTimeout(() => {
        setSequenceIndex(prev => prev + 1)
      }, currentItem)
      return () => clearTimeout(timer)
    }

    if (isTyping) {
      if (charIndex < currentItem.length) {
        const timer = setTimeout(() => {
          setDisplayText(prev => prev + currentItem[charIndex])
          setCharIndex(prev => prev + 1)
        }, speed)
        return () => clearTimeout(timer)
      } else {
        setIsTyping(false)
        if (sequenceIndex < sequences.length - 1) {
          const timer = setTimeout(() => {
            setSequenceIndex(prev => prev + 1)
          }, 1000)
          return () => clearTimeout(timer)
        }
      }
    }

    if (!isTyping && currentItem === '') {
      setIsTyping(true)
    }
  }, [sequenceIndex, charIndex, isTyping, sequences, speed, repeat, repeatCount])

  useEffect(() => {
    const timer = setTimeout(() => {
      setDisplayText('')
      setCharIndex(0)
      setIsTyping(true)
    }, 2000)
    return () => clearTimeout(timer)
  }, [sequenceIndex])

  return <span className={className}>{displayText}</span>
}