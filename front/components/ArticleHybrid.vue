<template>
  <div class="article hybrid overflow-hidden text-black bg-white rounded-tl-lg rounded-tr-lg">
    <ArticleGrid :article="article" />
    <article>
      <div v-for="(b, bi) in article.text" :key="`block-${bi}`" :class="b.type" class="block">
        <div class="left side" />
        <div class="mid">
          <ArticleGallery v-if="b.type === 'gallery'" :images="b.content.images" :type="b.content.type"
            :start="figNos.get(b.content.images[0])" />
          <div v-if="b.type === 'text'" v-html="refIds(b.content.text)" />
          <div v-if="b.type === 'heading'">
            <h2 v-html="b.content.text" />
          </div>
          <blockquote v-if="b.type === 'quote'" v-html="refIds(b.content.text)"></blockquote>
          <figure v-if="b.type === 'image'">
            <img :src="b.content.image[0].url" />
            <figcaption>
              <span class="sans-serif-uppercase mr-2">FIG {{ getFigNo(b) }} </span>
              <span v-html="urling(b.content.caption)"></span>
            </figcaption>
          </figure>
          <figure v-if="b.type === 'video'">
            <iframe v-if="youtubeId(b.content.url)" class="video"
              :src="`https://www.youtube-nocookie.com/embed/${youtubeId(b.content.url)}`" allowfullscreen
              allow="autoplay; encrypted-media; picture-in-picture" />
            <video v-else-if="b.content.video?.[0]" class="video" :src="b.content.video[0].url" controls />
            <figcaption>
              <span class="sans-serif-uppercase mr-2">Video</span>
              <span v-html="urling(b.content.caption || b.content.url)"></span>
            </figcaption>
          </figure>
        </div>
        <div class="right side">
          <div v-if="b.type === 'text' || b.type === 'quote'">
            <p
              v-for="(lit, li) in getLiterature(b)"
              :key="`side-literature-${li}`"
              class="side-literature"
              v-html="lit"
            />
          </div>
        </div>
      </div>
      <div class="article-footer" id="fn">
        <div class="block">
          <div class="left side" />
          <div class="mid">
            <p class="sans-serif-uppercase">References</p>
            <section
              v-html="article.references ? urling(article.references) : article.literature"
              class="footnotes"
            ></section>
          </div>
          <div class="right side" />
        </div>
      </div>
    </article>
  </div>
</template>

<script>
export default {
  name: 'ArticlePage',
  props: {
    article: Object
  },
  data() {
    return {
      literature: []
    }
  },
  computed: {
    figNos() {
      return figureNumbers(this.article.text)
    }
  },
  mounted() {
    this.$nextTick(this.fitSideNotes)
    window.addEventListener('resize', this.fitSideNotes)
    // images change the room next to them once they load
    this.$el.addEventListener('load', this.fitSideNotes, true)
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.fitSideNotes)
  },
  methods: {
    // side notes longer than their text push the next block down, leaving a gap; images never
    // have notes of their own, so let the notes run on next to the images that follow instead
    fitSideNotes() {
      const blocks = [...this.$el.querySelectorAll('article > .block')]
      blocks.forEach((block, i) => {
        const side = block.querySelector('.right.side')
        const notes = side.firstElementChild
        if (!notes) return
        side.style.marginBottom = ''
        let room = 0
        for (const next of blocks.slice(i + 1)) {
          if (!next.classList.contains('image')) break
          room += next.offsetHeight
        }
        const overflow = notes.getBoundingClientRect().bottom - block.querySelector('.mid').lastElementChild.getBoundingClientRect().bottom
        if (room && overflow > 0) side.style.marginBottom = `-${Math.min(overflow, room)}px`
      })
    },
    // the references as HTML, so links in them still work next to the text; without the ↑ back
    // to the text, which is right beside the note anyway
    parseLiterature(string) {
      const div = document.createElement('DIV')
      div.innerHTML = string
      return [...div.querySelectorAll('li')].map((li) => {
        li.querySelectorAll('a').forEach((a) => a.textContent.trim() === '↑' && a.remove())
        return urling(li.innerHTML.replace(/<\/?p>/g, '').trim())
      })
    },
    // the number links to the reference; the whole note used to be one link, so links in it were lost
    getLiterature(block) {
      if (!process.client) return []
      const literature = this.parseLiterature(this.article.literature)
      const div = document.createElement('DIV')
      div.innerHTML = block.content.text
      const notes = new Map()
      for (const sup of div.querySelectorAll('sup')) {
        const n = sup.innerText.match(/\d+/)?.[0]
        if (!n || notes.has(n)) continue
        const href = this.article.references ? '#fn' : sup.querySelector('a')?.getAttribute('href') || '#fn'
        notes.set(n, `<a class="sans-serif-uppercase" id="sn${n}" href="${href}">${n}.</a> ${literature[n - 1]}`)
      }
      return [...notes.values()]
    },
    // the ↑ in the references links back to #footnote-ref-N, but the Panel's text editor drops that id
    refIds(html) {
      return html.replace(/<a href="#((?:foot|end)note)-(\d+)"/g, '<a id="$1-ref-$2" href="#$1-$2"')
    },
    getFigNo(block) {
      return this.figNos.get(block)
    },
    urling,
    youtubeId,
  }
}
</script>

<style scoped>
.page-article {
  width: 100%;
  flex-flow: column nowrap;
  justify-content: center;
}

article {
  display: flex;
  flex-flow: column nowrap;
}

:deep(article img:not(.gallery-img)),
figure .video {
  width: 100%;
}

/* the video block itself also has the class video */
figure .video {
  aspect-ratio: 16 / 9;
}

:deep(article figcaption) {
  padding: 0 calc(2 * 0.666rem);
  line-height: 1.3;
}

.article-footer {
  margin: 0.666em 0;
}

:deep(.footnotes p) {
  word-break: break-word;
  display: inline;
}

:deep(li) {
  margin: 0.666em 0;
  word-break: break-word;
  text-indent: calc(1 * 0.666em) hanging;
  line-height: 1.3;
}

:deep(li a),
:deep(figcaption a),
:deep(.side-literature a:not([id])) {
  border-bottom: 1px dotted;
}

:deep(blockquote) {
  font-size: 1.1em;
  padding: 0 0 0 calc(4 * 0.666em);
  line-height: 1.2;
}

.block {
  width: 100%;
  display: flex;
}

.block .mid {
  width: 100%;
  max-width: calc(600px + calc(0.666em * 2));
  flex: 1;
}

.block .side > * {
  max-width: 400px;
}

.block > div {
  flex: 0.5;
  padding: 0.666em;
}

.block.image > div {
  padding: 0.666em 0;
}

.block.gallery > div {
  padding: 0.666em 0;
}

.block.heading > div {
  padding: 0.666em 0.666em 0 0.666em;
}

:deep(.block p:not(:first-of-type)) {
  margin: 0.666em 0 0 0;
}

.side-literature {
  display: -webkit-box;
  max-width: 66%;
  margin: 0.666em 0;
  font-size: 0.8em;
  word-break: break-word;
  text-overflow: ellipsis;
  opacity: 0.6;
  animation: blend-in 1s;
  overflow: hidden;
  transition: all 1s ease-in-out;
}

/* the notes of the text above may run on here; keep them clickable */
.block.image .side {
  pointer-events: none;
}

.side-literature:hover {
  opacity: 1;
}

@media (max-width: 768px) {
  :deep(article img:not(.gallery-img)) {
    width: 100vw;
    margin: 0;
  }

  :deep(article figcaption) {
    padding: 0 calc(1 * 0.666rem);
  }

  .side.left,
  .side.right {
    display: none;
  }
}
</style>
