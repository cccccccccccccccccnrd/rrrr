<?php

use Kirby\Cms\Page;

// Author, "Title," rrrreflect. Journal of Integrated Design Research, Volume 3, 2026
// The volume and year come from the category title ("Volume 3 (2026)").
function citationSuggestion(Page $page): string
{
  $category = $page->site()->draft($page->category()->value()); // toPage() skips drafts, and new volumes are drafts; draft() finds both
  if (!$category) return '';
  $volume = trim(preg_replace('/\(\d{4}\)/', '', $category->title()->value()));
  preg_match('/\d{4}/', $category->title()->value(), $year);
  $year = $year[0] ?? ($page->published()->isNotEmpty() ? $page->published()->toDate('Y') : date('Y'));
  return $page->author() . ', "' . $page->title() . ',"' . " rrrreflect. Journal of Integrated Design Research, $volume, $year";
}

Kirby::plugin('rrrr/docx-import', [
  // an empty citation is filled in (clear the field to regenerate it); a written one is never touched
  'hooks' => [
    'page.update:after' => function (Page $newPage) {
      if ($newPage->intendedTemplate()->name() !== 'article' || $newPage->suggestion()->isNotEmpty()) return;
      if ($suggestion = citationSuggestion($newPage)) $newPage->update(['suggestion' => $suggestion]);
    }
  ],
  'pageMethods' => [
    'citationSuggestion' => fn () => citationSuggestion($this)
  ],
  'sections' => [
    'docximport' => [
      'toArray' => fn () => [
        // vendored mammoth 1.11.0, served from ./assets (url is content-hashed by Kirby)
        'mammoth' => kirby()->plugin('rrrr/docx-import')->asset('mammoth.browser.min.js')->url(),
        // one public copy, also linked from the editor guide
        'template' => option('frontUrl', 'https://rrrreflect.org') . '/docs/rrrreflect-article-template.docx'
      ]
    ]
  ]
]);
