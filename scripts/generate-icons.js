// scripts/generate-icons.js
const { generateImages } = require('pwa-asset-generator');

(async () => {
  console.log('🚀 Генерация иконок PWA...');
  
  try {
    await generateImages('./public/logo.svg', './public/icons', {
      scrape: false,
      background: '#2c3e50',
      splashOnly: false,
      portraitOnly: false,
      log: true,
      padding: '20%',
      darkMode: true,
      manifest: './public/manifest.json',
      pathOverride: '/icons',
      opaque: false,
      iconOnly: false,
      favicon: true
    });
    
    console.log('✅ Иконки успешно сгенерированы!');
    console.log('📁 Папка с иконками: public/icons/');
  } catch (error) {
    console.error('❌ Ошибка генерации иконок:', error);
  }
})();