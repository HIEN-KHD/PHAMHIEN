import http.server,sys,os
os.chdir('/home/user/gt/web')
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.json':'application/json'}
    def log_message(self,*a): pass
http.server.ThreadingHTTPServer(('127.0.0.1',8123),H).serve_forever()
