/* eslint-disable @typescript-eslint/no-var-requires */
const gulp = require('gulp');
const clean = require('gulp-clean');
const replace = require('gulp-replace');
const through = require('through2');
const javascriptObfuscator = require('javascript-obfuscator');
const fs = require('fs');
const path = require('path');

// Export işlemi yapacak Gulp görevi
gulp.task('generate-index', function () {
  // Kaynak ve hedef dizinleri tanımlayın
  const srcDir = 'src';
  const outputFile = path.join(srcDir, 'index.ts');
  const exports = [];

  // Gulp stream ile tüm .service.ts ve .repository.ts dosyalarını tarayarak
  return gulp
    .src([`${srcDir}/**/*.service.ts`, `${srcDir}/**/*.repository.ts`, `${srcDir}/common/class/*.ts`])
    .pipe(
      through.obj(function (file, _, cb) {
        const relativePath = path.relative(srcDir, file.path);
        const importPath = `./${relativePath.replace(/\\/g, '/').replace(/\.ts$/, '')}`;
        // const fileName = path.basename(importPath);
        // const exportName = fileName.replace(/\.[^/.]+$/, '')

        // Export ifadelerini oluşturun
        exports.push(`export * from '${importPath}';`);
        cb(null, file);
      }),replace
    )
    .on('end', function () {
      // Export ifadelerini index.ts dosyasına yazın
      fs.writeFileSync(outputFile, exports.join('\n'), 'utf8');
      console.log(`Generated ${outputFile} with ${exports.length} exports.`);
    });
});

// Obfuscate edilecek dosya türlerini belirleyin
// const patterns = ['dist/**/*.repository.js', 'dist/**/*.service.js'];

const patterns = ['dist/**/*.js'];

// Obfuscate fonksiyonu
function obfuscate() {
  return through.obj(function (file, enc, cb) {
    if (file.isBuffer()) {
      const obfuscatedCode = javascriptObfuscator
        .obfuscate(file.contents.toString(), {
          compact: true,
          controlFlowFlattening: true,
          identifierNamesGenerator: 'hexadecimal',
        })
        .getObfuscatedCode();

      file.contents = Buffer.from(obfuscatedCode);
      fs.writeFileSync(file.path, file.contents); // Mevcut dosya yoluna yaz
      console.log(`File ${file.path} obfuscated successfully.`);
    }
    cb(null, file);
  });
}

// Gulp görevi
gulp.task('obfuscate', function () {
  return gulp.src(patterns).pipe(obfuscate());
});

// Proje dizinleri
const srcDir = 'src';
const destDir = 'build';
const libraryImportPath = '@signumtte/windesk-workorder';

// Dosyaları yeni bir klasöre kopyalama görevi
gulp.task('copy-files', function () {
  return gulp.src([`${srcDir}/**/*`], { base: srcDir }).pipe(gulp.dest(destDir));
});

// `service` ve `repository` dosyalarını silme görevi
gulp.task('clean-services-repositories', function () {
  return gulp
    .src([`${destDir}/**/*.service.ts`, `${destDir}/**/*.repository.ts`, `${destDir}/common/class/*.ts`], {
      read: false,
      allowEmpty: true,
    })
    .pipe(clean());
});

// Import ifadelerini güncelleme görevi
gulp.task('update-imports', function () {
  return gulp
    .src(`${destDir}/**/*.ts`)
    .pipe(replace(/from\s+['"].*\.service['"]/g, `from '${libraryImportPath}'`))
    .pipe(replace(/from\s+['"].*\.repository['"]/g, `from '${libraryImportPath}'`))
    .pipe(replace(/from\s+['"].*\.request.helper.class['"]/g, `from '${libraryImportPath}'`))
    .pipe(replace(/from\s+['"].*\.url.generator['"]/g, `from '${libraryImportPath}'`))
    .pipe(replace(/from\s+['"].*\.dealer['"]/g, `from '${libraryImportPath}'`))
    .pipe(replace(/from\s+['"].*\.creator['"]/g, `from '${libraryImportPath}'`))
    .pipe(gulp.dest(destDir));
});

// Tüm görevleri sırayla çalıştıran ana görev
gulp.task('default', gulp.series('copy-files', 'clean-services-repositories', 'update-imports'));