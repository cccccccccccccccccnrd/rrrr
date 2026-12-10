const URL = /https?:\/\/(?:www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b[-a-zA-Z0-9()@:%_+.~#?&/=]*(?<![.,:;?])/ // a full stop after a URL ends the sentence, not the URL

// Bare URLs become links. Links that are already there (Word hyperlinks) and URLs inside tags are
// left alone, apart from opening in a new tab.
export const urling = (html?: string | null) =>
  (html || '').replace(new RegExp(`(<a\\b[\\s\\S]*?</a>|<[^>]*>)|(${URL.source})`, 'gi'), (_, skip, url) =>
    skip
      ? skip.replace(/^<a (?=[^>]*href="http)(?![^>]*target=)/, '<a target="_blank" ')
      : `<a href="${url}" target="_blank">${url}</a>`
  )

// FIG numbers run through single images and gallery images in reading order
export const figureNumbers = (blocks: any[] = []) => {
  const numbers = new Map<object, number>()
  for (const b of blocks) {
    if (b.type === 'image') numbers.set(b, numbers.size + 1)
    if (b.type === 'gallery') for (const image of b.content.images || []) numbers.set(image, numbers.size + 1)
  }
  return numbers
}

export const youtubeId = (url = '') => url.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{11})/)?.[1]
