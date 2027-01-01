"""Builds index.html (the GitHub Pages copy) from guest-list-site/. Usage: build-pages.py [script web app URL]"""
import hashlib,json,pathlib,sys
d=pathlib.Path(__file__).parent;s=d/'guest-list-site';u=s/'sheet-url.txt'
if len(sys.argv)>1:u.write_text(sys.argv[1].strip()+'\n')
url=u.read_text().strip()
page=(s/'index.html').read_text()
def sub(old,new):
    global page
    assert page.count(old)==1,old
    page=page.replace(old,new)
sub('<meta name="viewport"','<meta name="robots" content="noindex,nofollow">\n<meta name="viewport"')
sub('</style>','''body:has(#gate:not([hidden])) :is(.tally,.pic,.hero figure,.bar,.end){display:none}
#gate{margin-top:24px}
#sync{font-size:14px;opacity:.85;margin:12px 0 0;min-height:21px}
.left{margin-top:14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.left p{margin:0;flex:1 1 220px;font-size:15px}
.left button{border:1.5px solid #2b3c6073;background:none;border-radius:12px;min-height:46px;padding:0 16px;font-weight:600}
#g-pass{width:100%;height:48px;border:1.5px solid var(--line);border-radius:12px;background:var(--paper);padding:0 14px;font-size:16px}
#gw{color:#a3290f;font-weight:500}
</style>''')
sub('    <form class="card" id="add" autocomplete="off">','''    <form class="card" id="gate" hidden>
      <h2>Open the guest list</h2>
      <label for="g-pass">Passcode</label>
      <input type="password" id="g-pass" autocomplete="current-password" autocapitalize="none">
      <p class="note">You only enter this once on each device.</p>
      <p class="note" id="gw" role="alert"></p>
      <button class="go" id="gb">Open the list</button>
    </form>
    <form class="card" id="add" autocomplete="off" hidden>''')
sub('''      </fieldset>
    </form>''','''      </fieldset>
    </form>
    <p id="sync" role="status"></p>
    <div class="left" id="left" hidden><p id="lt"></p><button type="button" id="ly">Add them</button><button type="button" id="ln">Discard</button></div>''')
sub('Loading the guest list…','The guest list opens with your passcode.')
sub('The list is taking longer than usual. Check your connection, and it will appear here.','The guest list opens with your passcode.')
sub('You may need edit access, or a better connection.','Check your connection and try again.')
sub('<script>\n{\nconst $=','<script>\nconst SHEET_URL='+json.dumps(url)+',PHOTO_V='+json.dumps(hashlib.sha256((d/'photo.bin').read_bytes()).hexdigest()[:8])+';\n'+(s/'pages-store.js').read_text()+'</script>\n<script>\n{\nconst $=')
# the invitation cards: a second view, only on the website
sub('    <picture class="pic"','''    <div class="tabs" role="group" aria-label="View"><button type="button" id="t-list" aria-pressed="true">Guest list</button><button type="button" id="t-inv" aria-pressed="false">Invitations</button><a href="hub/">Wedding hub</a></div>
    <picture class="pic"''')
sub('</body>',(s/'invitations.html').read_text()+'</body>')
(d/'index.html').write_text(page)
