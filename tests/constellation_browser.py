# SPDX-FileCopyrightText: 2026 ResoArc
# SPDX-License-Identifier: MIT
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import json,re,tempfile
root=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
 def end_headers(self):
  self.send_header('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; media-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
  self.send_header('Referrer-Policy','no-referrer')
  super().end_headers()
 def log_message(self,*a): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root/'site')))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
checks=[]
def check(name,condition):
 assert condition,name
 checks.append(name)
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True)
 for width in [390,1440]:
  context=browser.new_context(viewport={'width':width,'height':844},device_scale_factor=1,accept_downloads=True,reduced_motion='reduce')
  page=context.new_page(); errors=[]; writes=[]; ext=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.on('request',lambda r: writes.append(r.url) if r.method not in ['GET','HEAD'] else None)
  def route(r):
   if r.request.url.startswith(base):r.continue_()
   else:ext.append(r.request.url);r.abort()
  page.route('**/*',route)
  page.goto(base+'/constellation/',wait_until='networkidle')
  word=page.locator('.word')
  check(f'{width} nine distinct choices',word.count()==9 and len(set(word.all_text_contents()))==9)
  check(f'{width} initial disabled',page.locator('#create').is_disabled())
  for i in range(3): word.nth(i).click()
  word.nth(3).click()
  check(f'{width} max three',page.locator('.word[aria-pressed=true]').count()==3)
  page.locator('#create').click()
  page.wait_for_selector('#result:not([hidden])')
  url=page.url
  check(f'{width} URL',bool(re.search(r'#v1\.[0-9a-z]{6}\.[a-f0-9]{32}$',url)))
  check(f'{width} no overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
  labels=page.locator('#chosen').inner_text(); image=page.locator('canvas').evaluate('(c)=>c.toDataURL()')
  page.reload(wait_until='networkidle');page.wait_for_selector('#result:not([hidden])')
  check(f'{width} reload same',page.locator('#chosen').inner_text()==labels and page.locator('canvas').evaluate('(c)=>c.toDataURL()')==image)
  check(f'{width} no PII/no forwarded selection',page.locator('a[href*="iris-concierge"]').get_attribute('href')=='https://mole-mall.com/iris-concierge/')
  if width==390:
   page.locator('#play').click()
   page.wait_for_timeout(5000)
   page.wait_for_timeout(1500)
   check('Kling video decoded',page.locator('video').evaluate('(v)=>v.videoWidth>0 && v.currentTime>0'))
   page.locator('#pause').click()
   check('pause works',page.locator('video').evaluate('(v)=>v.paused'))
   page.locator('#export').click()
   page.wait_for_selector('#download:not([hidden])',timeout=25000)
   with page.expect_download() as download: page.locator('#download').click()
   f=Path(tempfile.gettempdir())/download.value.suggested_filename
   download.value.save_as(f)
   check('export actual video bytes',f.stat().st_size>50000)
   f.unlink()
  page.locator('#restart').click();check(f'{width} restart',page.locator('#choose').is_visible())
  page.goto(base+'/constellation/#v1.000000.'+'a'*32)
  check(f'{width} invalid token rejected',page.locator('#choose').is_visible())
  check(f'{width} no mutating or external requests',not writes and not ext)
  check(f'{width} no errors',not errors)
  page.goto(base+'/',wait_until='domcontentloaded')
  check(f'{width} QR root CTA',page.locator('a[href="/constellation/"]').count()==1)
  check(f'{width} original kintone / web links',page.locator('a[href="/products/kintone/"]').count()>0 and page.locator('a[href="/products/web/"]').count()>0)
  context.close()
 browser.close()
server.shutdown()
print(json.dumps({'passed':checks,'count':len(checks)},ensure_ascii=False))
