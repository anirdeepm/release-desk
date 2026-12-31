# Third-party notices

## BoardUI Free

Source files copied into this repository with `npx boardui@latest add button input textarea` (CLI 0.5.13).

- `src/components/base/buttons/button.tsx`
- `src/components/base/input/` (`input.tsx`, `label.tsx`, `hint-text.tsx`)
- `src/components/base/textarea/textarea.tsx`
- `src/styles/theme.css`, `src/styles/typography.css`
- `src/utils/cx.ts`, `src/utils/directional-icon.ts`

BoardUI by mertcan, https://www.boardui.com. The [BoardUI license page](https://www.boardui.com/license) states that the Free source is available under the MIT license. The copied files carry no copyright header of their own.

```text
MIT License

Copyright (c) BoardUI

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Light UI

The supplied Light UI kit provided the styles in `src/styles/light-ui/`.

## Wonder Icons

BoardUI's icon references have been adapted to [Wonder Icons](https://github.com/aquila-lab/wonder-icons), via `@wonder-design/icons-react`.

```text
MIT License

Copyright (c) 2026 Aquila Labs, Inc. (Wonder)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

```

## GSAP

`gsap` 3.15.1, installed from npm, is used for the short view and sort transitions. It is not MIT licensed: it ships under GreenSock's [Standard "no charge" license](https://gsap.com/standard-license).

## Owner avatars

Owner faces are requested at runtime from the [Tapback Memoji API](https://github.com/Wimell/Tapback-Memojis). The service's code is MIT licensed, but the images are Apple Memoji renders, which that license cannot cover. No image files are included in this repository's source. Initials are shown if the service is unavailable.

## Timeless Sans

`src/styles/fonts/` holds the Timeless Sans variable webfont published at https://timeless.co/type, unmodified. Copyright 2026 Timeless Ventures Private Limited, designed by Sandeep Prabhakaran and Samuel Oakes. They are used under the [Timeless Free Font License](public/timeless-license.txt), which allows embedding in a website and its repository when a copy of the license travels with them. It is not an open-source license: the font may not be modified, renamed or redistributed on their own.
