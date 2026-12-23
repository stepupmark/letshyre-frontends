// Generated settings: pnpm cloudfront:hosts
var CANONICAL = "www.letshyre.ai"
var ALSO_SERVE = []

var LOCALES = "en|hi|fr|ja|ar|te|ta|es|nl|ru|kn|ml|ur|bn|de|pt|it|ko|id"
var HOME_LOCALES = "en|hi|fr|ja|ar|te|ta|es|nl|ru|kn|ml|ur|bn|de|pt|it|ko|id"
var HOMES = HOME_LOCALES.split("|")
var LOCALE_PAGE = new RegExp("^/(" + LOCALES + ")(/[a-z0-9-]+){0,3}$")
var FILE =
  /\.(html|data|js|css|json|xml|txt|webmanifest|ico|png|jpe?g|webp|avif|svg|woff2|csv|docx|xlsx)$/
// generated responses skip the viewer-response function, so they carry their own HSTS
var HSTS = "max-age=63072000; includeSubDomains"

function queryOf(querystring) {
  var parts = []
  for (var key in querystring) {
    var item = querystring[key]
    var values = item.multiValue ? item.multiValue : [item]
    for (var i = 0; i < values.length; i++) {
      parts.push(values[i].value === "" ? key : key + "=" + values[i].value)
    }
  }
  return parts.length ? "?" + parts.join("&") : ""
}

function redirect(location, temporary) {
  return {
    statusCode: temporary ? 302 : 301,
    statusDescription: temporary ? "Found" : "Moved Permanently",
    headers: {
      location: { value: location },
      "cache-control": {
        value: temporary ? "private, no-store" : "max-age=86400",
      },
      "strict-transport-security": { value: HSTS },
    },
  }
}

function handler(event) {
  var request = event.request
  var uri = request.uri
  var host = request.headers.host ? request.headers.host.value : ""
  var query = queryOf(request.querystring)

  if (host !== CANONICAL && ALSO_SERVE.indexOf(host) === -1)
    return redirect("https://" + CANONICAL + uri + query)
  // absolute, so a path like //evil.com/ can't become a redirect to another site
  var origin = "https://" + host
  if (uri === "/" || uri === "/index.html") {
    var cookie = request.cookies && request.cookies.lh_locale
    var lang =
      cookie && HOMES.indexOf(cookie.value) !== -1 ? cookie.value : "en"
    return redirect(origin + "/" + lang + query, true)
  }
  if (uri.endsWith("/index.html")) {
    return redirect(origin + uri.slice(0, -"/index.html".length) + query)
  }
  if (uri.length > 1 && uri.endsWith("/")) {
    return redirect(origin + uri.slice(0, -1) + query)
  }
  // the deploy's manifest lives in the bucket; a key that can't exist makes it S3's 404 page
  if (uri.startsWith("/_deploy/")) {
    request.uri = "/_deploy"
    return request
  }
  if (FILE.test(uri)) return request
  if (LOCALE_PAGE.test(uri)) request.uri = uri + "/index.html"
  return request
}
