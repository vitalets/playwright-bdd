import { createBdd } from 'playwright-bdd';
import { trackMatchCalls } from '../track-match-calls';

const { Given } = createBdd();

trackMatchCalls();

Given('die Größenänderung {int} übernehmen', ({}) => {});
Given('{int} Straßenverkehrsordnungsänderungen geprüft', ({}) => {});
Given("l'été commence à {int} heures", ({}) => {});
Given('{int} œuvres complètes reçues', ({}) => {});
Given('el niño come {int} piñas', ({}) => {});
Given('{int} compañías españolas', ({}) => {});
Given('открыть настройки {string}', ({}) => {});
Given('{int} пользователей добавлено', ({}) => {});
Given('άνοιξε τις ρυθμίσεις {string}', ({}) => {});
Given('{int} χρήστες προστέθηκαν', ({}) => {});
Given('افتح الإعدادات {string}', ({}) => {});
Given('{int} مستخدمين جدد', ({}) => {});
Given('פתח את ההגדרות {string}', ({}) => {});
Given('{int} משתמשים חדשים', ({}) => {});
Given('打开设置页面{int}次', ({}) => {});
Given('{int}个用户已添加到系统中', ({}) => {});
Given('設定画面を開く{int}回', ({}) => {});
Given('{int}人のユーザーを追加しました', ({}) => {});
Given('설정 페이지를 엽니다 {int}', ({}) => {});
Given('{int}명의 사용자가 추가되었습니다', ({}) => {});
Given('सेटिंग्स खोलें {int}', ({}) => {});
Given('{int} उपयोगकर्ताओं को जोड़ा गया', ({}) => {});
Given('เปิดการตั้งค่า {int}', ({}) => {});
Given('{int} ผู้ใช้งานที่เพิ่มเข้ามา', ({}) => {});
Given('emoji \uD83D{}', ({}) => {});
Given('🚀 launch {int}( satellites)', ({}) => {});
Given('{int} 👩‍💻 deployments 𝒳𝒴𝒵', ({}) => {});
// NFD patterns are escaped so editors and formatters keep them decomposed.
Given('cafe\u0301 {int}', ({}) => {});
Given('{int} re\u0301sume\u0301s envoye\u0301s', ({}) => {});

// Share a prefix or a word with the definitions above, but match no step.
Given('die Größenänderung verwerfen', ({}) => {});
Given('打开设置页面', ({}) => {});
Given('{int}个用户已删除', ({}) => {});
Given('設定画面を閉じる', ({}) => {});
Given('🚀 abort', ({}) => {});
Given('{int} пользователей удалено', ({}) => {});

// NFC definitions: steps written in NFD do not match them, with or without the index.
Given('thé {int}', ({}) => {});
Given('{int} crème brûlée', ({}) => {});
