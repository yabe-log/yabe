'use client'
import { useCallback, useState, useTransition } from 'react'
import { CheckCircle2, FilePlus2, FileText, Save } from 'lucide-react'
import {
  PostEditor,
  deserializeFromMdx,
  serializeToMdx,
  type PostEditorSavePayload,
} from '@/components/PostEditor'
import {
  listPostsAction,
  loadPostAction,
  savePostAction,
} from '@/app/actions/posts'
import type { PostSummary, StorageAdapterKind } from '@/lib/storage/types'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { slugify } from '@/utils/postMdx'

export interface PostEditorWorkspaceProps {
  initialPosts?: PostSummary[]
  storageKind?: StorageAdapterKind
}

export const PostEditorWorkspace = ({
  initialPosts = [],
  storageKind = 'local',
}: PostEditorWorkspaceProps) => {
  const [posts, setPosts] = useState<PostSummary[]>(initialPosts)
  const [editorKey, setEditorKey] = useState(0)
  const [initialMdx, setInitialMdx] = useState<string>('')
  const [currentMdx, setCurrentMdx] = useState<string>('')

  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [savedSlug, setSavedSlug] = useState<string | undefined>(undefined)

  const [dirty, setDirty] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSaving, startSaveTransition] = useTransition()
  const [isLoadingPost, startLoadTransition] = useTransition()

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle)
    if (!slugTouched) {
      setSlug(slugify(nextTitle))
    }
    setDirty(true)
    setErrorMessage(null)
  }

  const handleSlugChange = (nextSlug: string) => {
    setSlugTouched(true)
    setSlug(nextSlug)
    setDirty(true)
    setErrorMessage(null)
  }

  const performSave = useCallback((mdxToSave: string) => {
    const resolvedTitle = title.trim() || 'Untitled'
    const resolvedSlug = slug.trim() || slugify(resolvedTitle)
    setErrorMessage(null)

    startSaveTransition(async () => {
      const result = await savePostAction({
        title: resolvedTitle,
        slug: resolvedSlug,
        previousSlug: savedSlug,
        mdx: mdxToSave,
      })

      if (!result.ok) {
        setErrorMessage(result.error)
        return
      }

      setTitle(result.title)
      setSlug(result.slug)
      setSavedSlug(result.slug)
      setDirty(false)
      setStatusMessage(`Saved to ${result.location}`)

      const updatedPosts = await listPostsAction()
      setPosts(updatedPosts)
    })
  }, [title, slug, savedSlug])

  const handleEditorSave = useCallback((payload: PostEditorSavePayload) => {
    setCurrentMdx(payload.mdx)
    performSave(payload.mdx)
  }, [performSave])

  const handleManualSave = () => {
    performSave(currentMdx)
  }

  const handleNewPost = () => {
    setTitle('')
    setSlug('')
    setSlugTouched(false)
    setSavedSlug(undefined)
    setInitialMdx('')
    setCurrentMdx('')
    setDirty(false)
    setStatusMessage(null)
    setErrorMessage(null)
    setEditorKey((prev) => prev + 1)
  }

  const handleLoadPost = (targetSlug: string) => {
    setErrorMessage(null)
    startLoadTransition(async () => {
      const loaded = await loadPostAction(targetSlug)
      if (!loaded) {
        setErrorMessage(`Could not load "${targetSlug}".`)
        return
      }
      setTitle(loaded.title)
      setSlug(loaded.slug)
      setSlugTouched(true)
      setSavedSlug(loaded.slug)
      setInitialMdx(loaded.mdx)
      setCurrentMdx(serializeToMdx(deserializeFromMdx(loaded.mdx)))
      setDirty(false)
      setStatusMessage(`Loaded content/posts/${loaded.slug}.mdx`)
      setEditorKey((prev) => prev + 1)
    })
  }

  return (
    <div className='flex flex-col gap-4'>
      <header className='flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-(--bg-elevated) px-5 py-4'>
        <div className='flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center'>
          <Input
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder='Post title...'
            aria-label='Post title'
            className='h-10 min-w-44 flex-1 text-base font-medium'
          />
          <div className='flex items-center gap-1.5 sm:w-64'>
            <span className='shrink-0 font-mono text-xs text-(--text)/44'>/</span>
            <Input
              value={slug}
              onChange={(e) => handleSlugChange(e.target.value)}
              placeholder='post-slug'
              aria-label='Post slug'
              className='h-10 font-mono text-xs'
            />
          </div>
        </div>

        <div className='flex shrink-0 items-center gap-2'>
          <Badge variant='soft' size='sm' className='capitalize'>
            {storageKind}
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type='button'
                  disabled={isLoadingPost}
                  className={buttonVariants({ variant: 'soft', size: 'sm' })}
                >
                  <FileText className='mr-1.5 size-4' />
                  Posts ({posts.length})
                </button>
              }
            />
            <DropdownMenuContent align='end' sideOffset={6} className='w-64'>
              <DropdownMenuGroup>
                <DropdownMenuLabel>Saved MDX Posts</DropdownMenuLabel>
                <DropdownMenuItem onClick={handleNewPost}>
                  <FilePlus2 className='size-4' />
                  <span>New post</span>
                </DropdownMenuItem>
                {posts.length > 0 && <DropdownMenuSeparator />}
                {posts.map((post) => (
                  <DropdownMenuItem
                    key={post.slug}
                    onClick={() => handleLoadPost(post.slug)}
                  >
                    <FileText className='size-4 text-(--text)/56' />
                    <div className='min-w-0 flex-1'>
                      <div className='truncate text-sm'>{post.title}</div>
                      <div className='truncate font-mono text-[11px] text-(--text)/48'>
                        {post.slug}.mdx
                      </div>
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            type='button'
            size='sm'
            loading={isSaving}
            onClick={handleManualSave}
          >
            <Save className='mr-1.5 size-4' />
            Save
          </Button>
        </div>
      </header>

      {(statusMessage || errorMessage || dirty) && (
        <div className='flex flex-wrap items-center justify-between gap-2 px-2 text-xs'>
          <div className='flex items-center gap-2'>
            {errorMessage && (
              <span className='text-red-600 dark:text-red-400'>{errorMessage}</span>
            )}
            {!errorMessage && statusMessage && (
              <span className='inline-flex items-center gap-1.5 text-(--text)/64'>
                <CheckCircle2 className='size-3.5 text-emerald-600 dark:text-emerald-400' />
                {statusMessage}
              </span>
            )}
          </div>
          {dirty && (
            <Badge variant='soft' size='sm'>
              Unsaved changes · ⌘S to save
            </Badge>
          )}
        </div>
      )}

      <PostEditor
        key={editorKey}
        defaultMdx={initialMdx || undefined}
        onMdxChange={(mdx) => {
          setCurrentMdx(mdx)
          setDirty(true)
        }}
        onSave={handleEditorSave}
      />
    </div>
  )
}
