self.__MIDDLEWARE_MATCHERS = [
  {
    "regexp": "^\\/da-website(?:\\/(_next\\/data\\/[^/]{1,}))?(?:\\/((?!_next|_vercel|.*\\..*).*))(\\.json)?[\\/#\\?]?$",
    "originalSource": "/((?!_next|_vercel|.*\\..*).*)"
  },
  {
    "regexp": "^\\/da-website(?:\\/(_next\\/data\\/[^/]{1,}))?(?:\\/(en|th|cn))(?:\\/((?:[^\\/#\\?]+?)(?:\\/(?:[^\\/#\\?]+?))*))?(\\.json)?[\\/#\\?]?$",
    "originalSource": "/(en|th|cn)/:path*"
  }
];self.__MIDDLEWARE_MATCHERS_CB && self.__MIDDLEWARE_MATCHERS_CB()