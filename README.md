# Sudorgin New Year Snow

[English](#english) · [Русский](#русский) · [Demo](https://sudorgin.net/demo/snow/) · [sudorgin.net](https://sudorgin.net) · [GitHub](https://github.com/kinogrant)

## English

A free WordPress plugin: falling snow, a garland under the header, snow on top of blocks and optional swinging baubles. It was first written for a client's online store; this version keeps the generic parts.

### Install

1. Download the zip from [Releases](https://github.com/kinogrant/sudorgin-new-year-snow/releases/latest).
2. WordPress admin: Plugins → Add Plugin → Upload Plugin → Install Now → Activate.
3. Clear the page cache if you use one.

### Settings

Settings → New Year Snow.

| Setting | Default |
|---|---|
| Falling snow | on |
| Garland under (CSS selector) | `header.wp-block-template-part, #masthead, .site-header, body > header` |
| Snow on top of (CSS selectors) | `.wp-block-cover, .wp-block-media-text, .widget, ul.products li.product` |
| Swinging baubles | off |
| Baubles on (CSS selectors) | empty: same blocks as snow on top |
| Last day of decor | the next 15 January |

Reduced motion and weak devices get no falling snow and no animation. A hidden tab stops the snowfall. WooCommerce checkout and account pages get nothing.

### Development

`assets/` holds the whole front end. `node demo/build.js` rebuilds `demo/index.html` from it; open `demo/index.html?test` to run the self-check. The `demo` folder is not needed on a WordPress site.

## Русский

Бесплатный плагин для WordPress: падающий снег, гирлянда под шапкой, снег на блоках и качающиеся шары по желанию. Сначала я написал это для интернет-магазина клиента, здесь осталась общая часть.

### Установка

1. Скачайте zip из [релизов](https://github.com/kinogrant/sudorgin-new-year-snow/releases/latest).
2. В админке: «Плагины» → «Добавить плагин» → «Загрузить плагин» → «Установить» → «Активировать».
3. Очистите кэш страниц, если он есть.

### Настройки

«Настройки» → New Year Snow.

| Настройка | По умолчанию |
|---|---|
| Falling snow (падающий снег) | включён |
| Garland under (селектор шапки) | `header.wp-block-template-part, #masthead, .site-header, body > header` |
| Snow on top of (блоки со снегом) | `.wp-block-cover, .wp-block-media-text, .widget, ul.products li.product` |
| Swinging baubles (шары) | выключены |
| Baubles on (блоки с шарами) | пусто: те же, что со снегом |
| Last day of decor (последний день) | ближайшее 15 января |

При «уменьшении движения» и на слабых устройствах нет падающего снега и анимации. В скрытой вкладке снегопад останавливается. На оформлении заказа и в кабинете WooCommerce плагин ничего не выводит.

## License

GPL-2.0-or-later, see [LICENSE](LICENSE). Author: [Valerii Sudorgin](https://sudorgin.net).
