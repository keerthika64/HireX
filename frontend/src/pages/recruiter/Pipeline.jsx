import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd'
import { MessageSquare, Calendar, Star, ExternalLink, ChevronLeft } from 'lucide-react'
import api from '../../utils/api'
import toast from 'react-hot-toast'
import { PageLoader } from '../../components/common/Loader'

const stages = [
  { id: 'applied',   label: 'Applied',      color: 'bg-gray-100 dark:bg-gray-800',       header: 'border-gray-400' },
  { id: 'screened',  label: 'Shortlisted',  color: 'bg-blue-50 dark:bg-blue-900/20',     header: 'border-blue-400' },
  { id: 'interview', label: 'Interview',    color: 'bg-yellow-50 dark:bg-yellow-900/20', header: 'border-yellow-400' },
  { id: 'offer',     label: 'Offer Sent',   color: 'bg-purple-50 dark:bg-purple-900/20', header: 'border-purple-400' },
  { id: 'hired',     label: 'Hired ✅',     color: 'bg-green-50 dark:bg-green-900/20',   header: 'border-green-400' },
  { id: 'rejected',  label: 'Rejected',     color: 'bg-red-50 dark:bg-red-900/20',       header: 'border-red-400' }
]

export default function Pipeline() {
  const { jobId } = useParams()
  const [pipeline, setPipeline] = useState({})
  const [loading, setLoading] = useState(true)
  const [selectedApp, setSelectedApp] = useState(null)
  const [slots, setSlots] = useState([{ date: '', time: '' }])
  const [jobTitle, setJobTitle] = useState('')

  useEffect(() => {
    loadPipeline()
    api.get(`/jobs/${jobId}`).then(r => setJobTitle(r.data.job?.title || ''))
  }, [jobId])

  const loadPipeline = async () => {
    try {
      const res = await api.get(`/applications/pipeline/${jobId}`)
      setPipeline(res.data.pipeline || {})
    } catch { toast.error('Failed to load pipeline') }
    finally { setLoading(false) }
  }

  const onDragEnd = async (result) => {
    const { source, destination, draggableId } = result
    if (!destination || source.droppableId === destination.droppableId) return

    const newStage = destination.droppableId
    const oldStage = source.droppableId
    const app = pipeline[oldStage]?.find(a => a._id === draggableId)
    if (!app) return

    // Optimistic update
    setPipeline(prev => ({
      ...prev,
      [oldStage]: prev[oldStage].filter(a => a._id !== draggableId),
      [newStage]: [...(prev[newStage] || []), { ...app, stage: newStage }]
    }))

    try {
      await api.put(`/applications/${draggableId}/stage`, { stage: newStage })
      toast.success(`Moved to ${newStage}`)
    } catch {
      toast.error('Failed to update stage')
      loadPipeline()
    }
  }

  const scheduleInterview = async () => {
    if (!selectedApp) return
    const validSlots = slots.filter(s => s.date && s.time)
    if (!validSlots.length) return toast.error('Add at least one slot')
    try {
      await api.put(`/applications/${selectedApp._id}/schedule`, { slots: validSlots })
      toast.success('Interview slots sent to candidate!')
      setSelectedApp(null)
      loadPipeline()
    } catch { toast.error('Failed to schedule') }
  }

  if (loading) return <PageLoader />

  const totalApplicants = Object.values(pipeline).flat().length

  return (
    <div className="px-4 py-6">
      <div className="max-w-screen-2xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Link to="/recruiter/dashboard" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <ChevronLeft size={20} className="text-gray-500" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">{jobTitle} — Pipeline</h1>
            <p className="text-sm text-gray-500">{totalApplicants} total applicants • Drag cards to update status</p>
          </div>
        </div>

        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {stages.map(stage => {
              const cards = pipeline[stage.id] || []
              return (
                <div key={stage.id} className="flex-shrink-0 w-72">
                  <div className={`rounded-xl border-t-4 ${stage.header} ${stage.color} p-3`}>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-gray-800 dark:text-gray-200 text-sm">{stage.label}</h3>
                      <span className="text-xs font-bold bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 w-6 h-6 rounded-full flex items-center justify-center shadow-sm">
                        {cards.length}
                      </span>
                    </div>

                    <Droppable droppableId={stage.id}>
                      {(provided, snapshot) => (
                        <div ref={provided.innerRef} {...provided.droppableProps}
                          className={`min-h-[120px] space-y-2 rounded-lg transition-colors ${snapshot.isDraggingOver ? 'bg-white/60 dark:bg-gray-700/40' : ''}`}>
                          {cards.map((app, index) => (
                            <Draggable key={app._id} draggableId={app._id} index={index}>
                              {(provided, snapshot) => (
                                <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}
                                  className={`bg-white dark:bg-gray-900 rounded-xl p-3 shadow-sm border border-gray-100 dark:border-gray-800 cursor-grab active:cursor-grabbing transition-shadow ${snapshot.isDragging ? 'shadow-lg ring-2 ring-primary-400' : 'hover:shadow-md'}`}>
                                  <div className="flex items-center gap-2 mb-2">
                                    <img src={app.applicant?.avatar || `https://ui-avatars.com/api/?name=${app.applicant?.name}&background=6366f1&color=fff&size=32`}
                                      className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                                    <div className="min-w-0">
                                      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{app.applicant?.name}</p>
                                      <p className="text-xs text-gray-500 truncate">{app.applicant?.location || 'No location'}</p>
                                    </div>
                                  </div>

                                  {app.aiScore > 0 && (
                                    <div className="flex items-center gap-1 mb-2">
                                      <Star size={11} className="text-yellow-500" />
                                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300">AI Score: {app.aiScore}/100</span>
                                    </div>
                                  )}

                                  <div className="flex flex-wrap gap-1 mb-3">
                                    {app.applicant?.skills?.slice(0, 2).map(s => (
                                      <span key={s} className="text-xs bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 px-2 py-0.5 rounded">{s}</span>
                                    ))}
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    <a href={app.resumeUrl} target="_blank" rel="noopener noreferrer"
                                      className="flex-1 text-xs text-center py-1.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-1">
                                      <ExternalLink size={10} /> Resume
                                    </a>
                                    <Link to={`/chat/${app.applicant?._id}`}
                                      className="flex-1 text-xs text-center py-1.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-1">
                                      <MessageSquare size={10} /> Chat
                                    </Link>
                                    {stage.id === 'screened' && (
                                      <button onClick={() => setSelectedApp(app)}
                                        className="flex-1 text-xs text-center py-1.5 bg-primary-50 dark:bg-primary-900/20 text-primary-600 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors flex items-center justify-center gap-1">
                                        <Calendar size={10} /> Schedule
                                      </button>
                                    )}
                                  </div>
                                </div>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </div>
                </div>
              )
            })}
          </div>
        </DragDropContext>
      </div>

      {/* Schedule Interview Modal */}
      {selectedApp && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="card p-6 w-full max-w-md">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Schedule Interview</h2>
            <p className="text-sm text-gray-500 mb-4">for {selectedApp.applicant?.name}</p>
            <div className="space-y-3 mb-4">
              {slots.map((slot, i) => (
                <div key={i} className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="label text-xs">Date {i + 1}</label>
                    <input type="date" className="input text-sm"
                      value={slot.date} onChange={e => { const s = [...slots]; s[i].date = e.target.value; setSlots(s) }} />
                  </div>
                  <div>
                    <label className="label text-xs">Time</label>
                    <input type="time" className="input text-sm"
                      value={slot.time} onChange={e => { const s = [...slots]; s[i].time = e.target.value; setSlots(s) }} />
                  </div>
                </div>
              ))}
            </div>
            {slots.length < 3 && (
              <button onClick={() => setSlots([...slots, { date: '', time: '' }])}
                className="text-sm text-primary-600 hover:underline mb-4 block">+ Add another slot</button>
            )}
            <div className="flex gap-3">
              <button onClick={() => { setSelectedApp(null); setSlots([{ date: '', time: '' }]) }} className="btn-secondary flex-1">Cancel</button>
              <button onClick={scheduleInterview} className="btn-primary flex-1">Send Slots</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
