import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { RiRobot2Line, RiCloseLine, RiSendPlane2Line, RiRestartLine } from 'react-icons/ri'
import { askAssistant } from '@/services/assistantService'
import './HotelAssistant.css'

const suggestions = ['Tìm phòng cho 2 người tối đa 500.000đ/đêm', 'Khách sạn có những tiện nghi gì?', 'Hướng dẫn đặt phòng và thanh toán']

// Lưu các cặp đã trả lời thành công. Không gửi lỗi UI, system prompt hay tool calls từ client.
function recentHistory(history, message) {
    const result = history.slice(-20).map(item => ({ ...item, text: item.text.slice(0, 6000) }))
    while (result.reduce((sum, item) => sum + item.text.length, message.length) > 24000) result.splice(0, 2)
    return result
}

function AnswerText({ text, sources = [], onNavigate }) {
    // React escape HTML. Link chỉ trỏ đến trang cố định hoặc ID backend đã tra cứu.
    const allowedLinks = new Set(['/auth/login', '/rooms', '/my-bookings', ...sources.map(source => source.url)])
    return text.split(/(\*\*[^*]+\*\*|\[[^\]\n]+\]\([^\s)]+\))/g).map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
        if (link && allowedLinks.has(link[2])) return <Link key={index} to={link[2]} onClick={onNavigate}>{link[1]}</Link>
        return part
    })
}

export default function HotelAssistant() {
    const [open, setOpen] = useState(false)
    const [input, setInput] = useState('')
    const [messages, setMessages] = useState([])
    const [history, setHistory] = useState([])
    const [pending, setPending] = useState(false)
    const [error, setError] = useState('')
    const requestRef = useRef(null)
    const inputRef = useRef(null)
    const endRef = useRef(null)

    useEffect(() => () => requestRef.current?.abort(), [])
    useEffect(() => { if (open) inputRef.current?.focus() }, [open])
    useEffect(() => { if (open) endRef.current?.scrollIntoView({ block: 'nearest' }) }, [open, messages, pending, error])

    async function send(question = input) {
        const message = question.trim()
        if (!message || message.length > 2000 || requestRef.current) return
        const controller = new AbortController()
        requestRef.current = controller
        setInput('')
        setError('')
        setPending(true)
        setMessages(previous => [...previous, { role: 'user', text: message }])
        try {
            const answer = await askAssistant(message, recentHistory(history, message), controller.signal)
            setMessages(previous => [...previous, { role: 'model', text: answer.message, sources: answer.sources }])
            setHistory(previous => recentHistory([...previous, { role: 'user', text: message }, { role: 'model', text: answer.message }], ''))
        } catch (failure) {
            if (!controller.signal.aborted) {
                setError(failure.response?.data?.message || 'Chưa kết nối được trợ lý. Vui lòng thử lại sau.')
                setInput(message)
            }
        } finally {
            if (!controller.signal.aborted) {
                setPending(false)
                requestRef.current = null
                inputRef.current?.focus()
            }
        }
    }

    function reset() {
        if (pending) return
        setMessages([])
        setHistory([])
        setError('')
        setInput('')
        inputRef.current?.focus()
    }

    return <div className="hotel-assistant">
        {open && <section className="hotel-assistant-panel" role="dialog" aria-label="Trợ lý My Hotel">
            <header className="hotel-assistant-header">
                <RiRobot2Line size={25} aria-hidden="true" />
                <div><strong>Trợ lý My Hotel</strong><span>Tìm phòng · Giá phòng · Đặt phòng</span></div>
                <button type="button" disabled={pending} onClick={reset} title="Cuộc trò chuyện mới" aria-label="Cuộc trò chuyện mới"><RiRestartLine /></button>
                <button type="button" onClick={() => setOpen(false)} title="Đóng" aria-label="Đóng trợ lý"><RiCloseLine /></button>
            </header>
            <div className="hotel-assistant-messages" aria-live="polite" aria-relevant="additions">
                <div className="hotel-assistant-bubble hotel-assistant-model">Xin chào! Bạn muốn tìm phòng ở đâu, cho bao nhiêu người và vào ngày nào? Tôi có thể tra giá, lịch phòng và hướng dẫn đặt phòng cho bạn.</div>
                {!messages.length && <div className="hotel-assistant-suggestions">{suggestions.map(question =>
                    <button type="button" key={question} onClick={() => send(question)}>{question}</button>)}</div>}
                {messages.map((message, index) => <div key={index} className={`hotel-assistant-bubble hotel-assistant-${message.role}`}>
                    <AnswerText text={message.text} sources={message.sources} onNavigate={() => setOpen(false)} />
                    {message.sources?.length > 0 && <div className="hotel-assistant-sources">{message.sources.filter(source =>
                        /^\/(rooms|hotels|bookings)\/[a-f0-9-]{36}$/i.test(source.url)).map(source =>
                        <Link key={`${source.type}:${source.id}`} to={source.url} onClick={() => setOpen(false)}>
                            <strong>{source.title}</strong><span>{source.subtitle}</span>
                            {source.pricePerNight !== undefined && <b>{new Intl.NumberFormat('vi-VN').format(source.pricePerNight)} đ/đêm</b>}
                        </Link>)}</div>}
                </div>)}
                {pending && <div className="hotel-assistant-status" role="status">Đang tra cứu và chuẩn bị câu trả lời…</div>}
                {error && <div className="hotel-assistant-error" role="alert">{error}<span>Câu hỏi đã được điền lại để bạn gửi lại.</span></div>}
                <div ref={endRef} />
            </div>
            <form className="hotel-assistant-form" onSubmit={event => { event.preventDefault(); send() }}>
                <label className="hotel-assistant-label" htmlFor="hotel-assistant-input">Câu hỏi dành cho trợ lý</label>
                <textarea id="hotel-assistant-input" ref={inputRef} value={input} maxLength={2000} rows={2}
                    placeholder="Ví dụ: 2 người, nhận 10/10, trả 12/10…" disabled={pending}
                    onChange={event => setInput(event.target.value)}
                    onKeyDown={event => {
                        if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send() }
                    }} />
                <button type="submit" disabled={pending || !input.trim()} aria-label="Gửi câu hỏi"><RiSendPlane2Line size={22} /></button>
            </form>
            <div className="hotel-assistant-note">Thông tin phòng được tra cứu khi bạn hỏi. Lịch trống có thể thay đổi trước khi đặt.</div>
        </section>}
        <button type="button" className="hotel-assistant-launcher" onClick={() => setOpen(previous => !previous)}
            aria-expanded={open} aria-label={open ? 'Ẩn trợ lý My Hotel' : 'Mở trợ lý My Hotel'}>
            {open ? <RiCloseLine size={24} /> : <><RiRobot2Line size={24} /><span>Hỏi trợ lý</span></>}
        </button>
    </div>
}
