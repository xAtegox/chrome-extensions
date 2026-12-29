/* =========================================================
   Dark — filter engine
   =========================================================
   One invert + hue-rotate on <html>, then the same filter again on every
   media element so photographs and videos come back the right way up.

   Effectively free — no DOM walking, no style recalculation — at the cost
   of being the crudest result. Colours that were chosen to sit together keep
   their relationships, but brand colours shift and background images set from
   a class (rather than an inline style) get inverted with everything else.

   Worth knowing: because <html>'s filter is applied *after* a child's own
   filter, media ends up with only the brightness/contrast part of the filter,
   which is exactly what we want.

   Pages that are already on the side the desktop wants are left completely
   alone: a dark page on a dark desktop, a light one on a light desktop.
   ========================================================= */

(function (LD) {
    'use strict';

    const INVERT = 'invert(1) hue-rotate(180deg)';

    function cssFor(theme, options) {
        const page = [INVERT];
        const extra = LD.filterValue(options);
        if (extra) page.push(extra);

        const surface = LD.format(theme.surface);
        const thumb = LD.format(theme.accent);

        const parts = [
            /* The background is pre-inverted so it comes back out as the
               theme's surface rather than black or white. */
            'html{background-color:' + LD.preInvert(theme.background) + '!important;' +
            'filter:' + page.join(' ') + '!important;color-scheme:light!important}',

            /* Body backgrounds would otherwise cover that surface. */
            'body{background-color:transparent!important}',

            /* Everything that must not be inverted twice. */
            'html img,html video,html picture,html canvas,html svg image,' +
            'html iframe,html embed,html object,html [style*="background-image"]{' +
            'filter:' + INVERT + '!important}',

            /* The root scrollbar is painted outside the filtered subtree, so
               it needs real colours rather than pre-inverted ones. */
            'html::-webkit-scrollbar{width:12px;height:12px;background-color:' + surface + '}',
            'html::-webkit-scrollbar-thumb{background-color:' + thumb + ';border-radius:6px}',
        ];

        return parts.join('\n');
    }

    /* Inverting a page flips it: a light page goes dark and a dark one goes
       light. Which of the two we want is decided by the desktop's mode, and
       the page-level check below keeps us from flipping a page that is already
       where it should be. */

    function create() {
        let host = null;
        let theme = null;
        let options = null;
        let running = false;
        let observers = [];
        let timer = 0;

        function build() {
            /* A page is inverted only when it is on the other side of the
               desktop: dark pages are inverted light, light pages inverted
               dark, and a page already matching the desktop is left alone. */
            const dark = LD.pageIsDark();
            const invert = theme.mode === 'light' ? dark : !dark;
            const parts = [];

            if (invert) parts.push(cssFor(theme, options));

            /* Dimming only makes sense on a page we darkened, but it must not
               drag the invert back in with it. */
            if (options.dimImages > 0 && theme.mode === 'dark') {
                const amount = (1 - (options.dimImages / 100) * 0.55).toFixed(3);
                const base = invert ? INVERT + ' ' : '';
                parts.push('html img,html video,html picture{filter:' + base +
                    'brightness(' + amount + ')!important}');
            }

            host.setCss(parts.join('\n'));
        }

        function schedule() {
            if (!running || timer) return;
            timer = setTimeout(() => {
                timer = 0;
                build();
            }, 250);
        }

        function apply(nextTheme, nextOptions) {
            theme = nextTheme;
            options = nextOptions;
            running = true;

            if (!host) host = LD.createSheetHost();
            host.adopt(document);
            build();

            /* Stylesheet or class changes can flip a page between light and
               dark, so the "already dark" check is re-run. */
            const observer = new MutationObserver(schedule);
            observer.observe(document, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['class', 'style', 'href'],
            });
            observers.push(observer);
        }

        function update(nextTheme, nextOptions) {
            theme = nextTheme;
            options = nextOptions;
            build();
        }

        function remove() {
            running = false;

            if (timer) {
                clearTimeout(timer);
                timer = 0;
            }

            for (const observer of observers) observer.disconnect();
            observers = [];

            if (host) {
                host.release(document);
                host.destroy();
                host = null;
            }
        }

        return { apply, update, remove };
    }

    LD.FilterEngine = { create };
})(globalThis.LD || (globalThis.LD = {}));
