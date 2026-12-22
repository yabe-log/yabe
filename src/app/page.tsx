import { getStorageKindAction, listPostsAction } from '@/app/actions/posts'
import { PostEditorWorkspace } from '@/components/PostEditorWorkspace'

export default async function Home () {
  const [initialPosts, storageKind] = await Promise.all([
    listPostsAction(),
    getStorageKindAction(),
  ])

  return (
    <div className='mx-auto w-full max-w-4xl px-4 py-8'>
      <PostEditorWorkspace initialPosts={initialPosts} storageKind={storageKind} />
    </div>
  )
}
