"""Builds index.html (the GitHub Pages copy) from guest-list-site/."""
import json,pathlib
d=pathlib.Path(__file__).parent;s=d/'guest-list-site'
page=(s/'index.html').read_text()
seed=json.dumps(json.loads((s/'guests.json').read_text()),ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
def sub(old,new):
    global page
    assert page.count(old)==1,old
    page=page.replace(old,new)
sub('<meta name="viewport"','<meta name="robots" content="noindex,nofollow">\n<meta name="viewport"')
sub('</style>','''.send{margin-top:16px;display:flex;gap:10px 16px;align-items:center;flex-wrap:wrap}
.send p{margin:0;flex:1 1 220px;font-size:15px}
.send button{border:1.5px solid #ffffff8c;background:none;border-radius:12px;min-height:46px;padding:0 16px;font-weight:600;transition:background .25s,color .25s}
.send button:hover{background:var(--cream);color:#1b2a23}
</style>''')
sub('''      </fieldset>
    </form>''','''      </fieldset>
    </form>
    <div class="send"><p>Changes save on this device only. Send a link so the other person gets them.</p><button type="button" id="send">Copy link with our changes</button></div>''')
sub('<script>\n{\nconst $=','<script>\nconst SEED='+seed+';\n'+(s/'pages-store.js').read_text()+'</script>\n<script>\n{\nconst $=')
sub("    draw()\n  },()=>{","    draw();if(!opened){opened=true;try{const undo=guestLink.open();if(undo)say('Added the changes from this link',undo)}catch{say('That link is incomplete. Ask for it again.')}}\n  },()=>{")
sub("(async()=>{\n  const slow","""$('send').onclick=async()=>{try{await navigator.clipboard.writeText(guestLink.make());say('Link copied. Paste it in a message.')}catch{say('Copying is blocked in this browser.')}};
addEventListener('hashchange',()=>location.reload());
let opened=false;
(async()=>{
  const slow""")
(d/'index.html').write_text(page)
