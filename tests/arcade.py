"""Browser checks for the static arcade. Run from the project root with Python + Playwright."""
from pathlib import Path
from playwright.sync_api import sync_playwright

from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class Static(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


ROOT = Path(__file__).resolve().parents[1]


def check(browser):
    errors = []
    page = browser.new_page(viewport={"width": 1366, "height": 768})
    page.set_default_timeout(8000)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(URL)
    js = page.evaluate
    page.click("#mute")
    page.click(".menu button:first-child")
    page.click(".soft")
    page.click(".hero:nth-child(3)")
    page.click("#startRow .primary")
    page.click(".panel .primary")
    page.click(".panel .primary")
    page.keyboard.down("d")
    page.wait_for_timeout(200)
    page.keyboard.up("d")
    assert not page.locator("#pad").is_visible()
    assert page.locator("#bindings").is_visible()
    page.keyboard.press("Escape")
    page.get_by_text("Reiniciar fase").click()
    for count in range(3):
        js("lose('Teste de checkpoint')")
        if count < 2:
            page.get_by_text("Tentar de novo").click()
    page.get_by_text("Ativar ajuda e tentar").click()
    assert js("assist && hp===10")
    js("win()")
    page.reload()
    page.click(".menu button:first-child")
    page.click(".hero:nth-child(3)")
    assert "Continuar" in page.locator("#startRow").inner_text().title()
    page.click("#startRow .primary")
    page.click(".panel .primary")
    page.click(".panel .primary")
    assert js("phase===1 && hero===2")
    js("phase=3;begin();true")
    for recipe in [0, 2, 4, 5, 13, 14, 15]:
        keys = js("""i=>recipes[i].parts.map(v=>[...document.querySelectorAll('.choices button')]
            .find(b=>b.textContent===v).dataset.hot)""", recipe)
        for key in keys:
            page.keyboard.press(key.lower())
        page.keyboard.press("Enter")
    assert js("phase===4 && save.recipes.length===7")
    page.click(".panel .primary")
    page.click(".panel .primary")
    assert js("current()[0].includes(\u0027Julgamento\u0027)")
    js("phase=5;begin();true")
    for key, action in [("j","a"), ("k","b"), ("l","c"), ("Space","x"), ("e","smart")]:
        page.keyboard.down(key)
        assert js("k=>down(k)", action)
        page.keyboard.up(key)
    # Exercise real movement and the contextual ability with the fixed-step clock.
    js("""() => {
      begin()
      press('r')
      press('smart')
      for(let tick=0;tick<4300 && mode==='play';tick++){
        const stage=run().section
        if(stage===1||stage===2){
          const target=stage===1?[139,615,305,728,58,544]:[115,395,675]
          const dest=target[Number($('#hud b').textContent.match(/(\d)\//)?.[1]||0)]||115
          if(tick%2===0){
            const x=window.avatarX||58
            unpress('l');unpress('r')
            if(Math.abs(x-dest)>9)press(x>dest?'l':'r')
          }
        }else{unpress('l');press('r')}
        const drawAvatar=dev
        dev=(...args)=>{window.avatarX=ctx.getTransform().e}
        game.draw()
        dev=drawAvatar
        elapsed+=1/60
        game.step(1/60)
        tap.clear()
      }
    }""")
    assert js("phase===6 && mode==='story'")
    js("begin()")
    page.wait_for_selector("#order")
    assert js("!!document.querySelector('#stage canvas:not(#field)')")
    page.keyboard.press("q")
    page.wait_for_function("document.querySelector('#hud').textContent.includes('Cauã')")
    page.keyboard.press("k")
    page.wait_for_function("document.querySelector('#order').textContent.includes('Henrique')")
    # Isolate the award transitions from the combat test.
    for i in [2, 0, 1]:
        js("i=>{hero=i;phase=route().length+3;begin();win()}", i)
        page.click(".panel .soft")
        if i == 1:
            assert js("!save.secret && allWon()")
            page.click(".panel .soft")
        assert page.locator("#pop").is_visible()
        if i == 2:
            page.get_by_text("Galeria",exact=True).last.click()
            assert page.locator(".prizes button:disabled").count() == 3
    assert js("save.secret")
    page.reload()
    page.get_by_text("Galeria",exact=True).click()
    assert page.locator(".prizes button:disabled").count() == 0
    for i in range(4):
        page.locator(".prizes button").nth(i).click()
        for label, size in [("Baixar para PC",(3840,2160)),("Baixar para celular",(1440,2560))]:
            with page.expect_download() as result:
                page.get_by_text(label).click()
            path = result.value.path()
            assert path and path.stat().st_size > 50000
            from PIL import Image
            with Image.open(path) as im:
                assert im.size == size
        page.get_by_text("Galeria", exact=True).last.click()
    assert not errors, errors
    page.close()


def mobile(browser):
    page = browser.new_page(viewport={"width":390,"height":844}, is_mobile=True, has_touch=True)
    page.goto(URL)
    js = page.evaluate
    js("save.mute=true;hero=0;phase=0;begin();true")
    cdp = page.context.new_cdp_session(page)
    def touch(cmd,points):
        cdp.send("Input.dispatchTouchEvent", {"type":cmd, "touchPoints":[
            {"x":x,"y":y,"id":i} for i,(x,y) in enumerate(points)]})
    def center(selector):
        box = page.locator(selector).bounding_box()
        return box["x"]+box["width"]/2,box["y"]+box["height"]/2
    x,y = center(".stick")
    a,b = center("[data-key=a]")
    touch("touchStart",[(x,y)])
    touch("touchMove",[(x+42,y)])
    touch("touchStart",[(x+42,y),(a,b)])
    assert js("dx()>.9 && down('a')")
    touch("touchEnd",[])
    assert js("dx()===0 && !down('a')")
    js("hero=1;phase=1;begin();true")
    x,y = center(".stick")
    touch("touchStart",[(x,y)])
    touch("touchMove",[(x+30,y-30)])
    assert js("dx()>.4 && dy()<-.4")
    touch("touchEnd",[])
    for w,h in [(844,390),(390,844),(320,568),(667,375)]:
        page.set_viewport_size({"width":w,"height":h})
        js("hero=2;phase=5;begin();true")
        for selector in [".stick","[data-key=a]","[data-key=b]","[data-key=c]","[data-key=x]"]:
            box = page.locator(selector).bounding_box()
            assert box and box["x"]>=0 and box["y"]+box["height"]<=h+1, (w,h,selector,box)
    page.close()


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Static, directory=str(ROOT))) as server, sync_playwright() as p:
        URL = f"http://127.0.0.1:{server.server_port}/"
        Thread(target=server.serve_forever,daemon=True).start()
        browser = p.chromium.launch(args=["--enable-unsafe-swiftshader"])
        check(browser)
        mobile(browser)
        browser.close()
        server.shutdown()
    print("OK • arcade, checkpoints, powers, mobile, 3D and wallpapers")
