=== Sudorgin New Year Snow ===
Contributors: sudorgin
Tags: snow, christmas, new year, garland, winter
Requires at least: 6.5
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Falling snow, a garland under the header, snow on top of blocks and optional baubles. Switches itself off after the date you set.

== Description ==

Holiday decor in one small script and one stylesheet:

* falling snow on a canvas, up to 60 flakes;
* a garland under the header (you set the CSS selector);
* snow lying on top of blocks (CSS selectors, up to 12 blocks);
* optional swinging baubles;
* a last day of decor, after which nothing is printed.

Visitors who ask for reduced motion, and weak devices (fewer than 4 CPU cores, less than 4 GB of memory or data saving on), get no falling snow and no animation; the still decor stays. The snowfall stops in a hidden tab. WooCommerce checkout and account pages get no decor at all. Decor never takes clicks.

No external requests and no database tables. One option stores the settings and is removed when you delete the plugin.

= About the author =

Made by Valerii Sudorgin, WordPress developer and SEO specialist.

* [sudorgin.net](https://sudorgin.net/) - site, articles and other free tools
* [Live demo](https://sudorgin.net/demo/snow/)
* [GitHub](https://github.com/kinogrant)
* [WordPress.org profile](https://profiles.wordpress.org/sudorgin/)

== Installation ==

1. In the admin go to Plugins, Add Plugin, Upload Plugin and choose the zip file.
2. Activate the plugin. Snow starts right away.
3. To change selectors or the last day, open Settings, New Year Snow.
4. If you use page caching, clear the cache.

== Frequently Asked Questions ==

= I see snow but no garland or no snow on blocks. Why? =

Your theme uses other class names. Right-click the header or the block, choose Inspect, and put its selector in Settings, New Year Snow.

= When does it turn off? =

After the last day of decor, 15 January by default, in the site time zone. Set a new date next winter.

= The garland or a bauble is cut off. =

The block or header hides overflow. Choose another selector.

== Changelog ==

= 1.0.0 =
* First release.
