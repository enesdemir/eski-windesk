#!/bin/bash

# Şifrelenecek Klasör isimlerini içeren dizi
encoded_folders=("Facility" "Asset" "Users" "WorkOrder" "Minio" "Employee" "Warehouse")

# Diğer Klasör isimlerini içeren dizi
folders=("Announcement" "ConfigService" "LogService" "NotificationService" "wintegration")

# Client klasörü 
client_folder="Facility/Client"

# Hedef klasör adı
target_folder="application"
zip_file="${target_folder}.zip"

# Komut satırı argümanlarını kontrol et
auto_publish="ask"  # Varsayılan olarak kullanıcıdan sorar
if [ "$1" == "-y" ]; then
  auto_publish="y"
elif [ "$1" == "-n" ]; then
  auto_publish="n"
fi

# Hedef zip dosyası var ise sil
if [ -f "$zip_file" ]; then
  rm -f "$zip_file"
fi

# Hedef klasör var ise sil
if [ -d "$target_folder" ]; then
  rm -rf "$target_folder"
fi

# Hedef klasörün var olup olmadığını kontrol et ve oluştur
if [ ! -d "$target_folder" ]; then
  mkdir "$target_folder"
fi

# Diğer Klasörleri kopyala
for folder in "${folders[@]}"; do
  # Eğer server klasörü varsa
  if [ -d "$folder/Server" ]; then
    # server klasörünün içeriğini gez
    find "$folder/Server" -type f ! -path "*/node_modules/*" -exec cp --parents {} "$target_folder" \;
  fi
done

# Client Klasörünü kopyala
if [ -d "$client_folder" ]; then
  # server klasörünün içeriğini gez
  find "$client_folder" -type f ! -path "*/node_modules/*" -exec cp --parents {} "$target_folder" \;
fi

echo "Diğer Klasörler kopyalandı."

# Sürüm numarasını artırmak için bir fonksiyon
increment_version() {
  version=$1
  IFS='.' read -r -a parts <<< "$version"
  ((parts[2]++))
  new_version="${parts[0]}.${parts[1]}.${parts[2]}"
  echo $new_version
}

# Klasörler arasında gezin
for folder in "${encoded_folders[@]}"; do
  # Eğer Server klasörü varsa
  if [ -d "$folder/Server" ]; then


    # dist veya build klasörleri varsa sil
    if [ -d "$folder/Server/dist" ]; then
      rm -rf "$folder/Server/dist"
    fi
    if [ -d "$folder/Server/build" ]; then
      rm -rf "$folder/Server/build"
    fi

    # Server klasörünüauto_publishn içeriğinde npm run generate-index, npm run build ve npm run obfuscate komutlarını çalıştır
    (cd "$folder/Server" && npm run generate-index && npm run build && npm run obfuscate)
    
    # package.json dosyasını dist klasörüne kopyala
    cp "$folder/Server/package.json" "$folder/Server/dist/"

    # package.json içindeki name değerini değiştir ve private anahtarını sil
    if [ "$folder" == "Facility" ]; then
      name="@signumtte/windesk-facility"
    elif [ "$folder" == "Asset" ]; then
      name="@signumtte/windesk-asset"
    elif [ "$folder" == "Users" ]; then
      name="@signumtte/windesk-users"
    elif [ "$folder" == "WorkOrder" ]; then
      name="@signumtte/windesk-workorder"
    elif [ "$folder" == "Minio" ]; then
      name="@signumtte/windesk-minio"
    elif [ "$folder" == "Employee" ]; then
      name="@signumtte/windesk-employee"
    elif [ "$folder" == "Warehouse" ]; then
      name="@signumtte/windesk-warehouse"
    fi

    # NPM'deki mevcut sürümü al ve bir üst sürüme çıkar
    current_version=$(npm view "$name" version 2>/dev/null)
    if [ -z "$current_version" ]; then
      current_version="0.0.0"
    fi
    new_version=$(increment_version "$current_version")

    # name değerini package.json içinde değiştir, private anahtarını sil, main ve types anahtarlarını ekle, version numarasını güncelle
    jq --arg name "$name" --arg version "$new_version" '.name = $name | del(.private) | .main = "index.js" | .types = "index.d.ts" | .version = $version' "$folder/Server/dist/package.json" > "$folder/Server/dist/package.tmp.json" && mv "$folder/Server/dist/package.tmp.json" "$folder/Server/dist/package.json"
    
    # Onay iste ve npm publish komutunu çalıştır
    if [ "$auto_publish" == "ask" ]; then
      read -p "Do you want to publish the package in $folder/Server/dist (y/n)? " confirm
    else
      confirm=$auto_publish
    fi

    if [ "$confirm" == "y" ]; then
      (cd "$folder/Server/dist" && npm publish)
      published_version=$new_version
    else
      echo "Publishing cancelled for $folder."
      published_version=$current_version
    fi

    # dist klasörünü sil
    rm -rf "$folder/Server/dist"

    # npm run gulp:default komutunu çalıştır
    (cd "$folder/Server" && npm run gulp:default)

    # Server klasörünün içeriğini gez ve node_modules hariç dosyaları hedef klasöre kopyala
    find "$folder/Server" -type f ! -path "*/node_modules/*" -exec cp --parents {} "$target_folder" \;

    # build klasörünü sil
    if [ -d "$folder/Server/build" ]; then
      rm -rf "$folder/Server/build"
    fi

    # application içindeki Server klasöründeki src klasörünü sil ve build klasörünün ismini src yap
    if [ -d "$target_folder/$folder/Server/src" ]; then
      rm -rf "$target_folder/$folder/Server/src"
    fi
    if [ -d "$target_folder/$folder/Server/build" ]; then
      mv "$target_folder/$folder/Server/build" "$target_folder/$folder/Server/src"
    fi

    # application içindeki Server klasöründe package.json'a dependencies ekle
    jq --arg name "$name" --arg version "$published_version" '.dependencies[$name] = $version' "$target_folder/$folder/Server/package.json" > "$target_folder/$folder/Server/package.tmp.json" && mv "$target_folder/$folder/Server/package.tmp.json" "$target_folder/$folder/Server/package.json"
  fi
done

# application içindeki tüm .gitignore dosyalarından .env satırını sil
# find "$target_folder" -name ".gitignore" -exec sed -i '/^.env$/d' {} \;

# Encoded folders içindeki servicelerin altında src/index.ts ve gulpfile.js dosyalarını sil
for folder in "${encoded_folders[@]}"; do
  if [ -d "$target_folder/$folder/Server" ]; then
    # src/index.ts dosyasını sil
    if [ -f "$target_folder/$folder/Server/src/index.ts" ]; then
      rm -f "$target_folder/$folder/Server/src/index.ts"
      echo "Deleted $target_folder/$folder/Server/src/index.ts"
    fi

    # gulpfile.js dosyasını sil
    if [ -f "$target_folder/$folder/Server/gulpfile.js" ]; then
      rm -f "$target_folder/$folder/Server/gulpfile.js"
      echo "Deleted $target_folder/$folder/Server/gulpfile.js"
    fi
  fi
done

# Encoded folders içindeki Server klasöründeki package.json dosyasını düzenle
for folder in "${encoded_folders[@]}"; do
  if [ -d "$target_folder/$folder/Server" ]; then
    package_file="$target_folder/$folder/Server/package.json"

    # package.json dosyasını kontrol et ve düzenle
    if [ -f "$package_file" ]; then
      # scripts altında istenen anahtarları sil
      jq 'del(.scripts["generate-index"]) | del(.scripts["obfuscate"]) | del(.scripts["gulp:default"])' "$package_file" > "$package_file.tmp" && mv "$package_file.tmp" "$package_file"

      # devDependencies altında istenen anahtarları sil
      jq 'del(.devDependencies["gulp"]) | del(.devDependencies["gulp-clean"]) | del(.devDependencies["gulp-replace"]) | del(.devDependencies["javascript-obfuscator"])' "$package_file" > "$package_file.tmp" && mv "$package_file.tmp" "$package_file"

      echo "Edited $package_file"
    fi
  fi
done

# # Encoded folders ve diğer folders içindeki Server klasörlerinde ve client_folder'da npm install -f komutunu çalıştır
# for folder in "${encoded_folders[@]}" "${folders[@]}"; do
#   if [ -d "$target_folder/$folder/Server" ]; then
#     (cd "$target_folder/$folder/Server" && npm install -f)

#     # yarn.lock dosyasını sil
#     if [ -f "$target_folder/$folder/Server/yarn.lock" ]; then
#       rm -f "$target_folder/$folder/Server/yarn.lock"
#     fi

#     # node_modules klasörünü sil
#     if [ -d "$target_folder/$folder/Server/node_modules" ]; then
#       rm -rf "$target_folder/$folder/Server/node_modules"
#     fi

#   fi
# done

# # Client folder'da npm install -f komutunu çalıştır
# if [ -d "$target_folder/$client_folder" ]; then
#   (cd "$target_folder/$client_folder" && npm install -f)

#   # yarn.lock dosyasını sil
#   if [ -f "$target_folder/$client_folder/yarn.lock" ]; then
#     rm -f "$target_folder/$client_folder/yarn.lock"
#   fi

#   # node_modules klasörünü sil
#   if [ -d "$target_folder/$client_folder/node_modules" ]; then
#     rm -rf "$target_folder/$client_folder/node_modules"
#   fi
# fi


# zip_folder="$target_folder/zip"

# # Zip klasörünü oluşturun
# mkdir -p "$zip_folder"

# # application klasörünü zip dosyasına ekle
# zip -r "$zip_folder/${target_folder}.zip" "$target_folder"

# # Client folder'ı zipleyip Client.zip oluştur
# if [ -d "$target_folder/$client_folder" ]; then
#   zip -r "$zip_folder/Client.zip" "$target_folder/$client_folder"
# fi

# # Encoded folders ve diğer folders içindeki Server klasörlerinin içeriğini zipleyip ayrı ayrı zip dosyaları oluştur
# for folder in "${encoded_folders[@]}" "${folders[@]}"; do
#   if [ -d "$target_folder/$folder/Server" ]; then
#     zip -r "$zip_folder/${folder}.zip" "$target_folder/$folder/Server"
#   fi
# done

echo "Dosyalar kopyalandı, npm komutları çalıştırıldı, package.json dosyaları düzenlendi."