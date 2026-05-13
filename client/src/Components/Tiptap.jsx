import { useEffect, useState, useRef } from 'react'
import nlp from 'compromise'
import { FaMicrophone, FaMicrophoneSlash } from 'react-icons/fa'
import { Color } from '@tiptap/extension-color'
import ListItem from '@tiptap/extension-list-item'
import TextStyle from '@tiptap/extension-text-style'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import TextAlign from '@tiptap/extension-text-align'
import {
  FaBold,
  FaHeading,
  FaItalic,
  FaListOl,
  FaListUl,
  FaParagraph,
  FaRedo,
  FaUndo,
  FaAlignLeft,
  FaAlignCenter,
  FaAlignRight,
  FaAlignJustify,
} from 'react-icons/fa'
import axios from 'axios'
import '../Styles/Tiptap.css'

const formatTranscript = (text) => {
  const punctuationMap = {
    'period': '.',
    'comma': ',',
    'coma': ',',
    'question mark': '?',
    'exclamation mark': '!',
    'colon': ':',
    'semicolon': ';',
    'new line': '\n',
    'newline': '\n',
    ' new line': '\n'
  }

  let processed = text.toLowerCase()
  for (const [spoken, symbol] of Object.entries(punctuationMap)) {
    const regex = new RegExp(spoken, 'gi')
    processed = processed.replace(regex, symbol)
  }

  processed = processed.replace(/(?:^|[.!?]\s+)(\p{Ll})/gu, (match) => match.toUpperCase())

  processed = processed.replace(/\s+([.,!?;:])/g, '$1')

  processed = processed.replace(/\si\s/g, ' I ')

  const doc = nlp(processed)
  doc.people().forEach((person) => {
    const original = person.text()
    const titleCase = original
      .split(' ')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')
    processed = processed.replace(new RegExp(original, 'g'), titleCase)
  })

  return processed.trim()
}

const colors = ['black', 'red', 'green', 'blue', 'orange', 'purple']

const MenuBar = ({ editor, toggleListening, isListening }) => {
  if (!editor) {
    return null
  }


  return (
    <div className="menu-bar">
      <button
        onClick={() => editor.chain().focus().toggleBold().run()}
        disabled={!editor.can().chain().focus().toggleBold().run()}
        className={editor.isActive('bold') ? 'is-active' : ''}
      >
        <FaBold />
      </button>

      <button
        onClick={() => editor.chain().focus().toggleItalic().run()}
        disabled={!editor.can().chain().focus().toggleItalic().run()}
        className={editor.isActive('italic') ? 'is-active' : ''}
      >
        <FaItalic />
      </button>

      <button
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={editor.isActive('bulletList') ? 'is-active' : ''}
      >
        <FaListUl />
      </button>

      <button
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={editor.isActive('orderedList') ? 'is-active' : ''}
      >
        <FaListOl />
      </button>

      <button
        onClick={() => editor.chain().focus().setParagraph().run()}
        className={editor.isActive('paragraph') ? 'is-active' : ''}
      >
        <FaParagraph />
      </button>

      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        className={editor.isActive('heading', { level: 1 }) ? 'is-active' : ''}
      >
        <FaHeading /> 1
      </button>

      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={editor.isActive('heading', { level: 2 }) ? 'is-active' : ''}
      >
        <FaHeading /> 2
      </button>

      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        className={editor.isActive('heading', { level: 3 }) ? 'is-active' : ''}
      >
        <FaHeading /> 3
      </button>

      <button
        onClick={() => editor.chain().focus().setTextAlign('left').run()}
        className={editor.isActive({ textAlign: 'left' }) ? 'is-active' : ''}
        title="Align left"
      >
        <FaAlignLeft />
      </button>

      <button
        onClick={() => editor.chain().focus().setTextAlign('center').run()}
        className={editor.isActive({ textAlign: 'center' }) ? 'is-active' : ''}
        title="Align center"
      >
        <FaAlignCenter />
      </button>

      <button
        onClick={() => editor.chain().focus().setTextAlign('right').run()}
        className={editor.isActive({ textAlign: 'right' }) ? 'is-active' : ''}
        title="Align right"
      >
        <FaAlignRight />
      </button>

      <button
        onClick={() => editor.chain().focus().setTextAlign('justify').run()}
        className={editor.isActive({ textAlign: 'justify' }) ? 'is-active' : ''}
        title="Justify"
      >
        <FaAlignJustify />
      </button>

      {colors.map(color => (
        <button
          key={color}
          onClick={() => editor.chain().focus().setColor(color).run()}
          style={{
            backgroundColor: color,
            border: editor.isActive('textStyle', { color }) ? '1px solid black' : '1px solid gray',
            width: '18px',
            height: '18px',
            margin: '0',
            borderRadius: '24px',
            cursor: 'pointer',
          }}
          title={`Set color: ${color}`}
        />
      ))}

      <button
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().chain().focus().undo().run()}
      >
        <FaUndo />
      </button>

      <button
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().chain().focus().redo().run()}
      >
        <FaRedo />
      </button>

      <button onClick={toggleListening}>
        {isListening ? <FaMicrophoneSlash color="red" /> : <FaMicrophone />}
      </button>
    </div>
  )
}

const getSentimentLabel = (label, score) => {
  console.log(`label: ${label}, score: ${score}`);
  if (score < 0.7) return { label: 'neutral', color: 'gray' };

  if (label === 'POSITIVE')
    return score > 0.98
      ? { label: 'very positive', color: 'green' }
      : { label: 'positive', color: 'limegreen' };

  if (label === 'NEGATIVE')
    return score > 0.98
      ? { label: 'very negative', color: 'red' }
      : { label: 'negative', color: 'orange' };

  return { label: 'neutral', color: 'gray' };
};

const Tiptap = (props) => {
  const [sentimentResult, setSentimentResult] = useState({ label: 'neutral', color: 'gray' })

  const [isListening, setIsListening] = useState(false)
  const recognition = useRef(null)

  const getSentiment = async (text) => {
    try {
      const { data } = await axios.post('/notes/sentiment', { text })
      const result = getSentimentLabel(data.label, data.score)
      setSentimentResult(result)

    } catch (error) {
      console.log('Error fetching sentiment: ', error)
    }
  }

  const editor = useEditor({
    extensions: [
      Color.configure({ types: [TextStyle.name, ListItem.name] }),
      TextStyle.configure({ types: [ListItem.name] }),
      StarterKit.configure({
        bulletList: {
          keepMarks: true,
          keepAttributes: false,
        },
        orderedList: {
          keepMarks: true,
          keepAttributes: false,
        },
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph', 'listItem'],
      }),
    ],
    content: ``,
    onUpdate({ editor }) {
      const html = editor.getHTML()
      const text = nlp(editor.getText()).normalize().text()

      getSentiment(text)

      props.handleEditorContent(editor.getHTML())
    },
  })

  useEffect(() => {
    if (!editor) return

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported in this browser')
      return
    }

    recognition.current = new SpeechRecognition()
    recognition.current.continuous = true
    recognition.current.interimResults = true
    recognition.current.lang = 'en-US'

    recognition.current.onresult = (event) => {
      let interimTranscript = ''
      let finalTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += transcript
        } else {
          interimTranscript += transcript
        }
      }

      const formattedFinal = formatTranscript(finalTranscript)
      if (formattedFinal && editor) {
        editor.commands.insertContent(formattedFinal + ' ')
      }
    }

    recognition.current.onerror = (event) => {
      console.error('Speech recognition error:', event.error)
    }

    return () => {
      recognition.current?.stop()
    }
  }, [editor])

  const toggleListening = () => {
    if (!recognition.current) return
    if (isListening) {
      recognition.current.stop()
      setIsListening(false)
    } else {
      recognition.current.start()
      setIsListening(true)
    }
  }

  useEffect(() => {
    if (props.noteContent && editor) {
      editor.commands.setContent(props.noteContent)
    }
  }, [props.noteContent, editor])

  useEffect(() => {
    if (props.submitted && editor) {
      editor.commands.clearContent()
    }
  }, [props.submitted, editor])

  return (
    <div>
      <MenuBar editor={editor} toggleListening={toggleListening} isListening={isListening} />
      <EditorContent editor={editor} spellCheck={false} />
      <div style={{ marginTop: '1rem', fontWeight: 'bold', color: sentimentResult.color, textAlign: 'center' }}>
        It seems like your sentiments are {sentimentResult.label}.
        {["negative", "very negative"].includes(String(sentimentResult.label).trim().toLowerCase())
          ? " Perhaps you could try doing some activities that would make you feel better."
          : " Would you like to write more about it?"}
      </div>
    </div>
  )
}

export default Tiptap