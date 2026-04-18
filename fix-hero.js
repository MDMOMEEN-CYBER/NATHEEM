const fs = require('fs');
const files = fs.readdirSync('.').filter(f => f.endsWith('.html') && f !== 'index.html');

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');

    // Remove the background css rules from the hero
    const bgRegex = /background:\s*linear-gradient\([^)]+\),\s*url\('([^']+)'\)[^;]+;\s*background-attachment:\s*fixed;/;
    const match = content.match(bgRegex);
    
    if(match) {
        let bgUrl = match[1];
        let prefix = file.split('.')[0].replace('-session', '');
        
        content = content.replace(bgRegex, '');
        
        // Add new CSS 
        const overlayCss = `
        .hero-bg-img {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            object-position: center top;
            z-index: 0;
            filter: brightness(0.9);
        }

        @media (max-width: 768px) {
            .hero-bg-img {
                object-position: center 15%;
            }
        }

        .hero-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(rgba(0, 0, 0, 0.4), rgba(5, 5, 5, 0.8));
            z-index: 1;
        }`;
        
        if (!content.includes('.hero-bg-img')) {
            const cssTarget = new RegExp(`(?=\\s*\\.${prefix}-hero::after)`);
            content = content.replace(cssTarget, overlayCss);
        }
        
        // Fix z-index for pseudo overlay to not hide the image
        const zIndexAfterRegex = new RegExp(`z-index:\\s*1;\\s*\n\\s*}\\s*\n\\s*\\.${prefix}-hero-content`, 'g');
        content = content.replace(zIndexAfterRegex, `z-index: 2;\n        }\n\n        .${prefix}-hero-content`);
        
        // Make sure hero-content gets z-index 3
        const zIndexRegex = new RegExp(`(\\.${prefix}-hero-content\\s*{[^}]*z-index:\\s*)2(;)`, "g");
        content = content.replace(zIndexRegex, "$13$2");

        // Inject HTML
        const heroSectionRegex = new RegExp(`(<section class=\"${prefix}-hero\">\n\\s*)(<div class=\"${prefix}-hero-content\">)`);
        const replacementHtml = `$1<img src="${bgUrl}" alt="Hero Background" class="hero-bg-img">\n        <div class="hero-overlay"></div>\n        $2`;
        
        content = content.replace(heroSectionRegex, replacementHtml);
        
        fs.writeFileSync(file, content);
        console.log('Updated: ' + file);
    }
});
