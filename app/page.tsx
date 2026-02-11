'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Loader2, Copy, Download, RefreshCw, Sparkles } from 'lucide-react'
import { callAIAgent } from '@/lib/aiAgent'

const THEME_VARS = {
  '--background': '0 0% 98%',
  '--foreground': '0 0% 8%',
  '--card': '0 0% 100%',
  '--card-foreground': '0 0% 8%',
  '--primary': '0 0% 8%',
  '--primary-foreground': '0 0% 98%',
  '--secondary': '0 0% 94%',
  '--secondary-foreground': '0 0% 12%',
  '--accent': '0 80% 45%',
  '--muted': '0 0% 92%',
  '--muted-foreground': '0 0% 40%',
  '--border': '0 0% 85%',
  '--input': '0 0% 80%',
  '--ring': '0 0% 8%',
} as React.CSSProperties

const AGENT_ID = '698cbfb353be4f08a4121620'

const TONES = [
  'Professional',
  'Casual',
  'Thought Leadership',
  'Inspirational'
]

interface LinkedInPostResponse {
  status: string
  result: {
    post_text: string
    image_description: string
    tone_used: string
    character_count: number
    suggested_hashtags: string[]
  }
  module_outputs?: {
    artifact_files?: string[]
  }
  message: string
  metadata?: {
    agent_name?: string
    timestamp?: string
  }
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center px-8">
      <div className="w-24 h-24 bg-secondary rounded-none flex items-center justify-center mb-6">
        <Sparkles className="w-12 h-12 text-muted-foreground" />
      </div>
      <h3 className="font-serif text-xl font-bold mb-2 text-foreground tracking-tight">No Post Generated Yet</h3>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-sm">
        Enter your post topic on the left and select a tone to generate an engaging LinkedIn post with a custom AI image.
      </p>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6 p-6">
      <div className="space-y-3">
        <div className="h-4 bg-muted rounded-none w-full animate-pulse"></div>
        <div className="h-4 bg-muted rounded-none w-5/6 animate-pulse"></div>
        <div className="h-4 bg-muted rounded-none w-4/6 animate-pulse"></div>
        <div className="h-4 bg-muted rounded-none w-5/6 animate-pulse"></div>
        <div className="h-4 bg-muted rounded-none w-3/6 animate-pulse"></div>
      </div>
      <div className="w-full aspect-[1200/627] bg-muted rounded-none animate-pulse"></div>
      <div className="flex gap-2">
        <div className="h-3 w-16 bg-muted rounded-none animate-pulse"></div>
        <div className="h-3 w-16 bg-muted rounded-none animate-pulse"></div>
        <div className="h-3 w-16 bg-muted rounded-none animate-pulse"></div>
      </div>
    </div>
  )
}

export default function Home() {
  const [topic, setTopic] = useState('')
  const [selectedTone, setSelectedTone] = useState('Professional')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedPost, setGeneratedPost] = useState<LinkedInPostResponse | null>(null)
  const [editablePostText, setEditablePostText] = useState('')
  const [copySuccess, setCopySuccess] = useState(false)
  const [downloadSuccess, setDownloadSuccess] = useState(false)
  const [error, setError] = useState('')
  const [sampleMode, setSampleMode] = useState(false)

  // Sample data effect
  useEffect(() => {
    if (sampleMode) {
      setTopic('AI transforming workplace productivity and enabling data-driven decision making')
      setSelectedTone('Inspirational')
      setGeneratedPost({
        status: 'success',
        result: {
          post_text: 'Excited about how AI is revolutionizing workplace productivity! From automating routine tasks to enabling data-driven decision making, artificial intelligence is transforming how we work. The future of work isn\'t about replacing humans—it\'s about augmenting human capabilities and unlocking new possibilities. Let\'s embrace this transformation together! #AI #WorkplaceTechnology #FutureOfWork',
          image_description: 'Professional illustration showing diverse professionals collaborating with AI tools, holographic displays, and productivity metrics in a modern office environment',
          tone_used: 'Inspirational and Professional',
          character_count: 287,
          suggested_hashtags: [
            '#AI',
            '#WorkplaceProductivity',
            '#DigitalTransformation',
            '#FutureOfWork',
            '#TechLeadership',
            '#Innovation'
          ]
        },
        module_outputs: {
          artifact_files: [
            '/artifacts/linkedin_post_ai_productivity_image.png'
          ]
        },
        message: 'LinkedIn post generated successfully with accompanying AI image',
        metadata: {
          agent_name: 'LinkedIn Post Creator Agent',
          timestamp: '2026-02-11T17:59:27'
        }
      })
      setEditablePostText('Excited about how AI is revolutionizing workplace productivity! From automating routine tasks to enabling data-driven decision making, artificial intelligence is transforming how we work. The future of work isn\'t about replacing humans—it\'s about augmenting human capabilities and unlocking new possibilities. Let\'s embrace this transformation together! #AI #WorkplaceTechnology #FutureOfWork')
    } else {
      setTopic('')
      setSelectedTone('Professional')
      setGeneratedPost(null)
      setEditablePostText('')
      setError('')
    }
  }, [sampleMode])

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError('Please enter a post topic')
      return
    }

    setIsGenerating(true)
    setError('')
    setCopySuccess(false)
    setDownloadSuccess(false)

    try {
      const message = `Generate a ${selectedTone.toLowerCase()} LinkedIn post about: ${topic}`
      const result = await callAIAgent(message, AGENT_ID)

      if (result?.success && result?.response) {
        const postData = result.response as LinkedInPostResponse
        setGeneratedPost(postData)
        setEditablePostText(postData?.result?.post_text ?? '')
      } else {
        setError('Failed to generate post. Please try again.')
      }
    } catch (err) {
      setError('An error occurred while generating the post.')
      console.error('Generation error:', err)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(editablePostText)
      setCopySuccess(true)
      setTimeout(() => setCopySuccess(false), 3000)
    } catch (err) {
      console.error('Copy failed:', err)
    }
  }

  const handleDownload = () => {
    const imageUrl = generatedPost?.module_outputs?.artifact_files?.[0]
    if (!imageUrl) return

    const link = document.createElement('a')
    link.href = imageUrl
    link.download = 'linkedin-post-image.png'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    setDownloadSuccess(true)
    setTimeout(() => setDownloadSuccess(false), 3000)
  }

  const handleRegenerate = () => {
    handleGenerate()
  }

  const charCount = topic.length
  const isOverLimit = charCount > 500

  return (
    <div style={THEME_VARS} className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
          <h1 className="font-serif text-2xl font-bold tracking-tight">LinkedIn Post Creator</h1>
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium tracking-tight cursor-pointer flex items-center gap-2">
              <input
                type="checkbox"
                checked={sampleMode}
                onChange={(e) => setSampleMode(e.target.checked)}
                className="w-4 h-4 rounded-none border-border"
              />
              Sample Data
            </label>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Input Section */}
          <div className="space-y-6">
            <Card className="border-border rounded-none shadow-none">
              <CardContent className="p-8 space-y-6">
                <div className="space-y-3">
                  <label htmlFor="topic" className="block text-sm font-medium tracking-tight">
                    What's your post about?
                  </label>
                  <Textarea
                    id="topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Enter your LinkedIn post topic or main idea..."
                    className="min-h-[200px] resize-none border-border rounded-none focus-visible:ring-ring font-sans text-base leading-relaxed"
                  />
                  <div className={`text-xs tracking-tight ${isOverLimit ? 'text-accent' : 'text-muted-foreground'}`}>
                    {charCount} / 500 characters {isOverLimit && '(over limit)'}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-medium tracking-tight">
                    Select Tone
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {TONES.map((tone) => (
                      <button
                        key={tone}
                        onClick={() => setSelectedTone(tone)}
                        className={`px-4 py-2 text-sm font-medium tracking-tight border rounded-none transition-colors ${
                          selectedTone === tone
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-card text-card-foreground border-border hover:bg-secondary'
                        }`}
                      >
                        {tone}
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={handleGenerate}
                  disabled={isGenerating || !topic.trim() || isOverLimit}
                  className="w-full bg-accent hover:bg-accent/90 text-white font-medium tracking-tight rounded-none h-12"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    'Generate Post'
                  )}
                </Button>

                {error && (
                  <div className="p-4 bg-accent/10 border border-accent/20 rounded-none">
                    <p className="text-sm text-accent tracking-tight">{error}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Agent Info */}
            <Card className="border-border rounded-none shadow-none bg-secondary/50">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 mt-2 bg-accent rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-xs font-medium tracking-tight mb-1">Powered by</p>
                    <p className="text-sm font-bold tracking-tight">LinkedIn Post Creator Agent</p>
                    <p className="text-xs text-muted-foreground tracking-tight mt-1">
                      Generates engaging LinkedIn posts with AI-generated images
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Preview Section */}
          <div>
            <Card className="border-border rounded-none shadow-none min-h-[600px]">
              {isGenerating ? (
                <LoadingSkeleton />
              ) : generatedPost?.result?.post_text ? (
                <CardContent className="p-8 space-y-6">
                  {/* Editable Post Text */}
                  <div className="space-y-3">
                    <label className="block text-xs font-medium tracking-tight text-muted-foreground">
                      Post Preview (Editable)
                    </label>
                    <Textarea
                      value={editablePostText}
                      onChange={(e) => setEditablePostText(e.target.value)}
                      className="min-h-[160px] resize-none border-border rounded-none focus-visible:ring-ring font-sans text-base leading-relaxed"
                    />
                    <div className="text-xs text-muted-foreground tracking-tight">
                      {editablePostText.length} characters
                    </div>
                  </div>

                  {/* AI Generated Image */}
                  {generatedPost?.module_outputs?.artifact_files?.[0] && (
                    <div className="space-y-3">
                      <label className="block text-xs font-medium tracking-tight text-muted-foreground">
                        AI Generated Image
                      </label>
                      <div className="w-full aspect-[1200/627] bg-secondary rounded-none overflow-hidden border border-border">
                        <img
                          src={generatedPost.module_outputs.artifact_files[0]}
                          alt={generatedPost?.result?.image_description ?? 'LinkedIn post image'}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {generatedPost?.result?.image_description && (
                        <p className="text-xs text-muted-foreground tracking-tight leading-relaxed">
                          {generatedPost.result.image_description}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Suggested Hashtags */}
                  {Array.isArray(generatedPost?.result?.suggested_hashtags) && generatedPost.result.suggested_hashtags.length > 0 && (
                    <div className="space-y-2">
                      <label className="block text-xs font-medium tracking-tight text-muted-foreground">
                        Suggested Hashtags
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {generatedPost.result.suggested_hashtags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 bg-secondary text-secondary-foreground text-xs font-medium tracking-tight border border-border rounded-none"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Metadata */}
                  <div className="flex items-center gap-4 text-xs text-muted-foreground tracking-tight pt-2 border-t border-border">
                    <span>Tone: {generatedPost?.result?.tone_used ?? 'N/A'}</span>
                    <span>•</span>
                    <span>Characters: {generatedPost?.result?.character_count ?? 0}</span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-4">
                    <Button
                      onClick={handleRegenerate}
                      variant="outline"
                      className="flex-1 border-border rounded-none hover:bg-secondary"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Regenerate
                    </Button>
                    <Button
                      onClick={handleCopy}
                      variant="outline"
                      className="flex-1 border-border rounded-none hover:bg-secondary"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      {copySuccess ? 'Copied!' : 'Copy Post'}
                    </Button>
                    <Button
                      onClick={handleDownload}
                      variant="outline"
                      disabled={!generatedPost?.module_outputs?.artifact_files?.[0]}
                      className="flex-1 border-border rounded-none hover:bg-secondary"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      {downloadSuccess ? 'Downloaded!' : 'Download Image'}
                    </Button>
                  </div>

                  {/* Success Messages */}
                  {copySuccess && (
                    <div className="p-3 bg-secondary border border-border rounded-none">
                      <p className="text-xs text-foreground tracking-tight">Post text copied to clipboard successfully!</p>
                    </div>
                  )}
                  {downloadSuccess && (
                    <div className="p-3 bg-secondary border border-border rounded-none">
                      <p className="text-xs text-foreground tracking-tight">Image download started!</p>
                    </div>
                  )}
                </CardContent>
              ) : (
                <EmptyState />
              )}
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
