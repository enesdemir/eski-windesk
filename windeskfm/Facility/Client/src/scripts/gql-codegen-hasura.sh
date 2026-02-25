#!/bin/sh

# .env dosyasını oku ve değişkenleri yükle
ENV_FILE=".env"

if [ -f "$ENV_FILE" ]; then
    # `grep` ile yorum satırlarını (# ile başlayanları) çıkar ve `sed` ile çift tırnak ekle
    export $(grep -v '^#' "$ENV_FILE" | xargs)
fi

# Kullanıcıdan Hasura API URL'sini al, boşsa .env'den gelen değeri kullan
echo "Enter the Hasura GraphQL API URL (press Enter to use default from .env):"
read -r USER_HASURA_API

# Eğer kullanıcı giriş yapmadıysa, .env içindeki VITE_HASURA_API değerini kullan
HASURA_API=${USER_HASURA_API:-$VITE_API_HASURA}

# HASURA_API'nin gerçekten dolu olup olmadığını kontrol et
if [ -z "$HASURA_API" ]; then
    echo "❌ Error: HASURA_API is empty! Make sure to define VITE_HASURA_API in .env or enter it manually."
    exit 1
fi

blue=$(tput setaf 4)
normal=$(tput sgr0)
printf "%40s\n" "↪️  Would you like to auto-refresh the SDLs? ${blue} [y/N] ${normal}"
read -r answer

if [ "$answer" != "${answer#[Yy]}" ] ;then 
    echo "Okay, going for it 🥳"
    npx get-graphql-schema "$HASURA_API/v1/graphql" > ./codegen_config/schemas/hasura.graphql
    echo "Fetched Hasura Micro Service 🟢"
else
    echo "Cool, I'll read the schema from the local files in /schema folder 🚀"
fi

cd "$(dirname "$0")" || exit
cd ../graphql

rm -rf */hasura/*.hooks.tsx
cd ../..
npx graphql-codegen --config codegen_config/codegen.hasura.yml

exec "$@"
