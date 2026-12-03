export const escapeStudioHtml=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const inline=value=>escapeStudioHtml(value)
  .replace(/\*\*([^*\n]+)\*\*|__([^_\n]+)__/g,(_,stars,underscores)=>'<strong>'+(stars??underscores)+'</strong>')
  .replace(/(^|\s)\*([^*\n]+)\*(?=\W|$)/g,'$1<em>$2</em>');

// This is deliberately not a general Markdown parser. Do not create links or
// interpret supplied HTML; those would let generated content control the page.
export function renderStudioCopy(value){
  const lines=String(value??'').trim().split(/\r?\n/);
  const blocks=[];
  let list=[],paragraph=[];
  const flushList=()=>{if(list.length){blocks.push('<ul>'+list.join('')+'</ul>');list=[];}};
  const flushParagraph=()=>{if(paragraph.length){blocks.push('<p>'+paragraph.join('<br>')+'</p>');paragraph=[];}};
  for(const line of lines){
    const text=line.trim();
    const heading=text.match(/^#{1,6}\s+(.+)$/);
    const bullet=text.match(/^[-*+]\s+(.+)$/);
    if(!text){flushParagraph();flushList();}
    else if(heading){flushParagraph();flushList();blocks.push('<h4>'+inline(heading[1])+'</h4>');}
    else if(bullet){flushParagraph();list.push('<li>'+inline(bullet[1])+'</li>');}
    else {flushList();paragraph.push(inline(text));}
  }
  flushParagraph();flushList();
  return blocks.join('');
}
