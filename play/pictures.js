// Each line covers ten cards, starting at 21. A dash keeps the picture on the answer.
const revealPictures = {};
addPictures('animals', `
🦇 🥚+🐦 🦒+7️⃣ 🐪 🐆+💨 🦫 🦩+🦐 🥚 🐦+🌺 🦏
🦧 8️⃣ 🐜+🍃 🪺 🦎 🦒+🌳 🐸 🐛+🍃 🐈+👂 🐻‍❄️
🐝+🌼 🐊+❤️ 🐾+🌊 🐦+🪵 🦇+🔊 🦌 🦋+🌷 🐨 🇲🇬 🪽+💧
🐨+🫆 ⚡+🌊 🐪+🌵 🪰 🐆 🐄+4️⃣ 🇳🇿 🐒 🦫+🪵 🛡️
`);
addPictures('ocean', `
🌏 🌕 🦈 🐙+3️⃣ 🌏+🌊 🪸 🥚+🌊 🐙+🔵 🦷 🌿+🌊
🐋 🌎+🌊 🦈 ✨+🪼 🌍 🦞 🐟+🫧 🦦+🪨 🐠 🌊+🌡️
🦐 🐋+🦷 🧂 🦑 🦭 🌊 🏝️ 🧭+🧊 🐢 🐟
🌋+🧪 🦀+🐚 🌏 🇦🇺 🔊 🔴 ⭐+🌊 🧊+🌊 🐟+🏞️ 🤿+⬇️
`);
addPictures('dinos', `
🥚+🦖 ☄️ 🦴 🛡️+🦴 🪽+🦎 🦕 👍 🌟+👑 🎺 🌊+🦎
💀 🦖+☄️ 🦴+🛡️ 🌏 💩+🪨 🐊+⛵ 👀+🦴 🐾+🪨 🦕+🦖 🇲🇽
🪶 3️⃣+🛡️ 🐾 🌍 🦎+🦷 🖋️+📖 🦖+🐦 🦆 🟠+🪰 🦖
- 🌎 🦴+🔍 🪨 🦕 🛡️ 🦴+⏳ 🦖 💪+🦕 🦴+⏳
`);
addPictures('nature', `
🍃 🌱+💨 🌦️ ⛈️ 🥔 💧+☁️ 🍂 🌿 🌍+☀️ 🌳+💧
🌫️+💧 🍌 💨 🌲+🍂 💨 🌸 🧊+💨 🌱+☀️ 🌳+🍾 ☁️
🌀 🎋 🐝+🌼 ⚡ 🪵 🌈+🔴 🌱+💧 🍁 🌬️ 🍃+🔍
❄️+🏔️ 🍂 ☀️+🌊 🪰+🌱 🔄 🌱 🗺️ 🧅 ⛈️+🧊 🌴
`);
addPictures('earth', `
🇦🇺 🇨🇦 🇧🇷 🇲🇦 🇳🇿 🇹🇷 🇻🇳 🇸🇮 🇰🇿 🇵🇪
🇺🇦+🌉 🇭🇺+🌉 🇨🇿+🌉 🇮🇹+🌉 🇵🇹+🌉 🏴󠁧󠁢󠁳󠁣󠁴󠁿+🌉 🇫🇷+🌉 🇵🇱+🌉 🇪🇬+🌉 🇮🇶+🌉
🇯🇴 🇰🇭 🇹🇿 🇮🇹 🇸🇮 🇬🇧 🇲🇽 🇦🇺 🇪🇨 🇹🇷
🌏+🌊 🏜️ 🌎+🏔️ 🇺🇦+🌊 🌍 🇬🇱 🇪🇸+🇲🇦 🏴󠁧󠁢󠁳󠁣󠁴󠁿+🏔️ 🏞️ 🇧🇴
`);
addPictures('food', `
🇪🇸+🥘 🇰🇷 🇻🇳 🇨🇦+🍟 🏴󠁧󠁢󠁳󠁣󠁴󠁿 🇹🇭 🇮🇹 🇪🇸+🍅 🇬🇪 🇪🇹
🫘 🥑 🌱 🌳 🌽 🥬 🫘 🍆 🥔 🍚
🪵 🌱 🌸 🌿 🍞+🫧 🥛 🇬🇷+🧀 🇮🇹+🍚 🍊+🫖 🌳
🍝+🦷 🫘+💧 🌾+🧈 🥚+🍰 🌶️+🔥 🌱 🫚 🥕+🔪 🍣 🌾
`);
addPictures('puzzle', `
🌌+🎨 🇪🇸+🎨 🇳🇱+🎨 🕰️+🎨 🐚+🎨 😱+🎨 🌙+🎨 🌅+🎨 🎻 🪈
🇫🇷+🎭 🥁 🪐+🎶 🌊+🎶 🌙+🎹 🦁+🎶 🌳+🎶 🇺🇦+📖 🇬🇧+📖 🇪🇸+📖
🏝️+🗺️ 👑+🌹 📅 🥈 🍐🍐🍐 🕛 🪙 🪷 🤝+6️⃣ ✂️+6️⃣
🎲+8️⃣ ✖️+2️⃣ 📆 9️⃣+🔍 ⚖️ 🕯🕯🕯 🧦+3️⃣ 🕒 🧱+⚖️ 🐑+9️⃣
`);
addPictures('space', `
☀️+🪨 🔴+🌀 📏 ☀️ 🌍+☀️ 🌡️+🔥 🪐+🌕 🧑‍🚀+🌍 🌌+🌀 ☄️
☀️+⏱️ 🔄 🚀+🌕 🚨+⭐ 🔴+🌋 ⭐ 🌑 🪨 🧑‍🚀+⬇️ 🔵
⚫ 🌍+💨 🌋 🔭 🪨+🌍 ⭐+🧭 🌕+🌍 🌕+🌊 🛰️ ⭐+🪐
🔵+☀️ ☀️+⚡ 🌒+🌓 🔵+⭐ 🔵+🧊 🧑‍🚀+🌕 🔴+2️⃣ 🌌 🚀+🔥 🌍+☀️
`);
addPictures('science', `
⚡ 🌡️ 🥈 🧊+💧 🎵 💧+7️⃣ 🔴 🍞+🫧 🔊 🌡️
🚄 🏔️+🌡️ 🌈 ⚛️+➖ 🧪 🌦️ 🌡️ 🎈 📐 🏖️
🥤 🔌+⏱️ 🧊+💨 🎺 🚲+🛞 🛤️+☀️ ☀️+🔵 📻 🔩 🥛+💧
🍎+⬇️ ✏️ 🫧+🌈 ⚡+🚫 🧂 🧊+🌡️ 🍲+🌡️ ☀️+⚡ 🧊+⚖️ 🧺+🌀
`);
addPictures('body', `
🖐️ 🦴 🩸 👂+🦴 🩸+🍬 🦵+🦴 🫁 💪+🦴 👁️ 🍽️
🫀+4️⃣ 💧 ☀️ 🧠 🦷 🖐️ 🦴+🩸 🫀+🫁 👂+🎵 🍽️
🩸 🦴 🫁+💨 🍄+👅 🧠+⚡ 💪 💅 🫁+🩸 🦵 🩺
👄+🍞 🩸+🩹 👶+🦷 🦵+🦴 👁️+🌙 🎤+🎶 👂+🔄 💧 💦+💨 🧬
`);

addPictures('animals', `
- 🦬 - - - 🦌 - -
`, 65);

addPictures('ocean', `
- 🦀+🕷️ 🌊 - 🦑+🌈 - - -
`, 65);

addPictures('dinos', `
🦖+📖 🪺+🚀 📏 - - - - 🐟
`, 65);

addPictures('nature', `
- - - - 🪺 🥜 - 🌲
`, 65);

addPictures('earth', `
- - ⛰️ 🌎+🐬 - - - 🏔️
`, 65);

addPictures('food', `
- - - - 🍲 - 🌱 -
`, 65);

addPictures('puzzle', `
🎳 - - ⏱️ - - - 🦁+❓
`, 65);

addPictures('space', `
- ☄️ 🧑‍🚀+🇺🇦 - - - 🪐+⛲ -
`, 65);

addPictures('science', `
- - - - 🚁 🧲 - -
`, 65);

addPictures('body', `
- - - - 🤸 🥛+🦴 - -
`, 65);

addPictures('animals', `
🥬 🦛+☀️ - - 🎶+🌙 - 🪳 -
`, 77);

addPictures('ocean', `
🐠+🏖️ 🐋+🧠 - - - - 🦈+⏳ -
`, 77);

addPictures('food', `
🚇+👃 🥬 - - - 🥣+⭐ 🌿 -
`, 77);

addPictures('science', `
🕰️ 🌡️ - - - - - 👟
`, 77);

addPictures('body', `
🦠 👁️ - - - - 👄+🍇 -
`, 77);

addPictures('dinos', `
🦖+🇬🇧 🌳+🏙️ - - - 🏖️+🦴 - ⛵
`, 77);

addPictures('nature', `
🍦 🏔️+🌬️ - - - - ❄️+🌱 -
`, 77);

addPictures('earth', `
🌋+🌊 🇱🇸 - - - - - 🏜️+🔭
`, 77);

addPictures('puzzle', `
🐦+🎶 🐌 - - - - 🕵️ -
`, 77);

addPictures('space', `
🌟 🔭+👓 - - 🛰️+📀 - - ☄️
`, 77);

addPictures('animals', `
🐾 🦎 - - - - 🐼 🐦
`, 89);

addPictures('ocean', `
🌬️ 🐢+🌡️ - - 🪨 - - -
`, 89);

addPictures('dinos', `
🪨 🪶 - - - - - -
`, 89);

addPictures('space', `
👩‍🚀 🌕 - - - ✨ - 🔭
`, 89);

addPictures('earth', `
🌋 🏛️ - - - 🏙️ 🛶 -
`, 89);

addPictures('body', `
💅 🩸 - - ✋ 👂 - 💧
`, 89);

addPictures('nature', `
🌲 🪵 - - 🌳 - - -
`, 89);

addPictures('food', `
🔪 🥤 - - - - - 🥬
`, 89);

addPictures('puzzle', `
🔁 🔊 - 🎶 - - - -
`, 89);

addPictures('science', `
🌉 🧊 - - - 🛡️ - -
`, 89);

addPictures('animals', `
🐦 🐁 - - 🦎 - 🦂 -
`, 101);

addPictures('ocean', `
🌊 🐟+🐟 - - - - 🪨 -
`, 101);

addPictures('dinos', `
🐢 🐬 - 🥚 - - - 🌊
`, 101);

addPictures('space', `
🌗 🧊 - - - - - 🌌
`, 101);

addPictures('earth', `
🕒 🏞️ - - - - 🌊 -
`, 101);

addPictures('body', `
🩸 👅 - - - 👁️ - -
`, 101);

addPictures('nature', `
🌺 🍄 🌳 - - - - -
`, 101);

addPictures('food', `
🍲 🍞 - 🧀 - - - -
`, 101);

addPictures('puzzle', `
♟️ 🕊️ - 🔺+🟦 - - - 📖
`, 101);

addPictures('science', `
🔋 ⚡ - - 🥄 - - -
`, 101);

addPictures('animals', `
🦁 🐝 - - - - - -
`, 113);

addPictures('ocean', `
🐳+🌸 🚢 - 🧊 🌊 - - -
`, 113);

addPictures('dinos', `
🛡️ ☄️ 🦖 - - - 🌿 -
`, 113);

addPictures('space', `
🧑‍🚀 ☄️ - - - ☀️+🌍 - -
`, 113);

addPictures('earth', `
🏝️ 🌊 - - 🏔️ - - -
`, 113);

addPictures('body', `
🦴 🫀 - - 🩺 🦵 - -
`, 113);

addPictures('nature', `
🥥 🌪️ - 🪷 - - - 🧭
`, 113);

addPictures('food', `
🍊 🌡️ - 🔴 🍁 - - -
`, 113);

addPictures('puzzle', `
📜 🧩 - - 👃 - - -
`, 113);

addPictures('science', `
📻 🥤 - 🦴 - - 🔧 -
`, 113);

/** Map reveal pictures to consecutive IDs of one world, starting at `first` (21 for the first block's adult rows). */
function addPictures(world, rows, first = 21) {
  rows.trim().split(/\s+/).forEach((value, i) => {
    if (value !== '-') revealPictures[world + '-' + (i + first)] = value;
  });
}

/** Render the correct answer's local artwork for reveals and the discovery book, falling back to the world's icon. */
function illustration(q) {
  // Some question types draw their own reveal (counting groups, patterns, maps); see web/formats.js.
  const own = typeof kind === 'function' && kind(q).picture(q);
  if (own) return own;
  const picture = q.answers[0][2] || revealPictures[q.id] || worlds[q.world][0];
  const parts = picture.split('+');
  if (parts.length === 1) return icon(picture);
  return '<span class="multi">' + parts.map(icon).join('') + '</span>';
}
