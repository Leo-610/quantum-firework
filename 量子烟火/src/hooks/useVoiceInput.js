import { useState, useRef, useEffect, useCallback } from 'react'

/** 浏览器原生中文语音转文字 Hook（Web Speech API，无第三方依赖） */
export function useVoiceInput({ onTranscript, lang = 'zh-CN' } = {}) {
  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null

  const supported = Boolean(SpeechRecognition)
  const [listening, setListening] = useState(false)
  const [voiceError, setVoiceError] = useState(null)
  const recognitionRef = useRef(null)
  const onTranscriptRef = useRef(onTranscript)

  useEffect(() => {
    onTranscriptRef.current = onTranscript
  }, [onTranscript])

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort()
      } catch {
        // ignore
      }
    }
  }, [])

  const stop = useCallback(() => {
    try {
      recognitionRef.current?.stop()
    } catch {
      // ignore
    }
    setListening(false)
  }, [])

  const start = useCallback(() => {
    if (!SpeechRecognition) {
      setVoiceError('当前浏览器暂不支持语音输入，建议使用 Chrome / Edge / Safari')
      return
    }
    setVoiceError(null)
    try {
      const recognition = new SpeechRecognition()
      recognition.lang = lang
      recognition.continuous = false
      recognition.interimResults = false
      recognition.maxAlternatives = 1

      recognition.onstart = () => setListening(true)
      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(r => r[0]?.transcript || '')
          .join('')
          .trim()
        if (transcript) {
          onTranscriptRef.current?.(transcript)
        }
      }
      recognition.onerror = (event) => {
        if (event.error === 'not-allowed') {
          setVoiceError('麦克风权限未开启，请在浏览器地址栏允许访问')
        } else if (event.error === 'no-speech') {
          setVoiceError('没有检测到语音，再试一次吧')
        } else if (event.error !== 'aborted') {
          setVoiceError('语音识别暂时不可用，请直接打字倾诉')
        }
        setListening(false)
      }
      recognition.onend = () => setListening(false)

      recognitionRef.current = recognition
      recognition.start()
    } catch {
      setVoiceError('无法启动语音识别，请检查麦克风权限')
      setListening(false)
    }
  }, [SpeechRecognition, lang])

  const toggle = useCallback(() => {
    if (listening) {
      stop()
    } else {
      start()
    }
  }, [listening, start, stop])

  return { supported, listening, voiceError, start, stop, toggle }
}
