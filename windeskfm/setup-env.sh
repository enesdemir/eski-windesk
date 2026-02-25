#!/bin/bash

# ============================================================
# WindeskFM - Environment Setup Script
# ============================================================
# Bu script tüm mikroservisler için .env dosyalarını oluşturur.
# Docker Compose ile başlatılan altyapı servisleriyle uyumludur.
#
# Kullanım: bash setup-env.sh
# ============================================================

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔══════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║    WindeskFM - Environment Setup Script       ║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════════════╝${NC}"
echo ""

# Ortak değişkenler
MONGO_HOST="localhost"
MONGO_PORT="27017"
MONGO_USER="root"
MONGO_PASS="windeskfm123"
NEO4J_HOST="localhost"
NEO4J_PORT="7687"
NEO4J_SCHEME="neo4j"
NEO4J_USER="neo4j"
NEO4J_PASS="windeskfm123"
NEO4J_DB="neo4j"
REDIS_HOST="localhost"
REDIS_PORT="6379"
KAFKA_BROKER="localhost:9092"
KEYCLOAK_URL="http://localhost:8080"
KEYCLOAK_REALM="windeskfm"
KEYCLOAK_CLIENT_ID="ifm_facility_client"
KEYCLOAK_CLIENT_SECRET=""
MINIO_ENDPOINT="localhost"
MINIO_PORT="9000"
MINIO_ACCESS_KEY="minioadmin"
MINIO_SECRET_KEY="minioadmin123"
MINIO_BUCKET="windeskfm"

create_env_if_not_exists() {
    local file=$1
    local content=$2
    local service_name=$3
    
    if [ -f "$file" ]; then
        echo -e "${YELLOW}  ⚠  $service_name .env zaten mevcut, atlanıyor (üzerine yazılmayacak)${NC}"
        return
    fi
    echo "$content" > "$file"
    echo -e "${GREEN}  ✓  $service_name .env dosyası oluşturuldu${NC}"
}

# ─────────────────────────────────────────────────
# Facility Server
# ─────────────────────────────────────────────────
echo -e "\n${BLUE}📦 Facility Server${NC}"
create_env_if_not_exists "$SCRIPT_DIR/Facility/Server/.env" "\
DATABASE_LINK=mongodb://${MONGO_USER}:${MONGO_PASS}@${MONGO_HOST}:${MONGO_PORT}
DB_USER=${MONGO_USER}
DB_PASS=${MONGO_PASS}
FACILITY_DB_NAME=facility
CLASSIFICATION_DB_NAME=classification
ROOM_DB_NAME=room
KEYCLOAK_URL=${KEYCLOAK_URL}
KEYCLOAK_REALM=${KEYCLOAK_REALM}
KEYCLOAK_CLIENT_ID=${KEYCLOAK_CLIENT_ID}
KEYCLOAK_CLIENT_SECRET=${KEYCLOAK_CLIENT_SECRET}
NODE_TLS_REJECT_UNAUTHORIZED=0
KAFKA_BROKER=${KAFKA_BROKER}
KAFKA_CLIENT_ID=facility-service
KAFKA_CONSUMER_GROUP_ID=facility-consumer
CACHE_TTL=5
CACHE_HOST=${REDIS_HOST}
CACHE_PORT=${REDIS_PORT}
CACHE_MAX=100
NEO4J_HOST=${NEO4J_HOST}
NEO4J_PORT=${NEO4J_PORT}
NEO4J_SCHEME=${NEO4J_SCHEME}
NEO4J_USERNAME=${NEO4J_USER}
NEO4J_PASSWORD=${NEO4J_PASS}
NEO4J_DATABASE=${NEO4J_DB}
ASSET_URL=http://localhost:3012
STRUCTURE_URL=http://localhost:3010
NOVU_API_KEY=
FACILITY_APP_PORT=3010
MINIO_URL=http://localhost:3016" "Facility Server"

# ─────────────────────────────────────────────────
# Facility Client
# ─────────────────────────────────────────────────
echo -e "\n${BLUE}🖥️  Facility Client${NC}"
create_env_if_not_exists "$SCRIPT_DIR/Facility/Client/.env" "\
VITE_KEYCLOAK_REALM=${KEYCLOAK_REALM}
VITE_KEYCLOAK_CLIENTID=${KEYCLOAK_CLIENT_ID}
GENERATE_SOURCEMAP=false
SERVER_TIMEZONE=Europe/Istanbul
VITE_API_FACILITY=http://localhost:3010
VITE_API_WINFORM=http://localhost:3011
VITE_API_USER=http://localhost:3013
VITE_API_MINIO=http://localhost:3016
VITE_API_ASSET=http://localhost:3012
VITE_API_WORKSPACE=http://localhost:3011
VITE_API_WINTEGRATION=http://localhost:3019
VITE_API_ANNOUNCEMENT=http://localhost:3017
VITE_API_KEYCLOAK=${KEYCLOAK_URL}
VITE_API_PLANNER_CLIENT=
VITE_API_PLANNER_SERVER=
VITE_API_SHOW_INTEGRATION_INFORMATION=false
VITE_CLIENT_URL=http://localhost:5173
VITE_IS_DEVELOPMENT=true
VITE_SERVER_TIMEZONE=Europe/Istanbul" "Facility Client"

# ─────────────────────────────────────────────────
# Asset Server
# ─────────────────────────────────────────────────
echo -e "\n${BLUE}📦 Asset Server${NC}"
create_env_if_not_exists "$SCRIPT_DIR/Asset/Server/.env" "\
DATABASE_LINK=mongodb://${MONGO_USER}:${MONGO_PASS}@${MONGO_HOST}:${MONGO_PORT}
DB_USER=${MONGO_USER}
DB_PASS=${MONGO_PASS}
FACILITY_DB_NAME=facility
CLASSIFICATION_DB_NAME=classification
ROOM_DB_NAME=room
KEYCLOAK_URL=${KEYCLOAK_URL}
KEYCLOAK_REALM=${KEYCLOAK_REALM}
KEYCLOAK_CLIENT_ID=${KEYCLOAK_CLIENT_ID}
KEYCLOAK_CLIENT_SECRET=${KEYCLOAK_CLIENT_SECRET}
KAFKA_BROKER=${KAFKA_BROKER}
KAFKA_CLIENT_ID=asset-service
KAFKA_CONSUMER_GROUP_ID=asset-consumer
CACHE_TTL=5
CACHE_HOST=${REDIS_HOST}
CACHE_PORT=${REDIS_PORT}
CACHE_MAX=100
NEO4J_HOST=${NEO4J_HOST}
NEO4J_PORT=${NEO4J_PORT}
NEO4J_SCHEME=${NEO4J_SCHEME}
NEO4J_USERNAME=${NEO4J_USER}
NEO4J_PASSWORD=${NEO4J_PASS}
NEO4J_DATABASE=${NEO4J_DB}
STRUCTURE_URL=http://localhost:3010/structure
JOINTSPACE_URL=http://localhost:3010/jointspace
CONTACT_URL=http://localhost:3010/contact
TYPE_URL=http://localhost:3012/type
COMPONENT_URL=http://localhost:3012/component
RESOURCES_URL=http://localhost:3012/resources
SPARE_URL=http://localhost:3014/spare
WAREHOUSE_URL=http://localhost:3014/warehouse
BPM_URL=
WINTEGRATION_CREATE_SAT_REQUEST_URL=
WINTEGRATION_SAP_URL=
NOVU_API_KEY=
ASSET_APP_PORT=3012
WAREHOUSE_MAIN_URL=http://localhost:3014" "Asset Server"

# ─────────────────────────────────────────────────
# Users Server
# ─────────────────────────────────────────────────
echo -e "\n${BLUE}📦 Users Server${NC}"
create_env_if_not_exists "$SCRIPT_DIR/Users/Server/.env" "\
DATABASE_LINK=mongodb://${MONGO_USER}:${MONGO_PASS}@${MONGO_HOST}:${MONGO_PORT}
DB_USER=${MONGO_USER}
DB_PASS=${MONGO_PASS}
USER_DB_NAME=users
JAEGER_HOST=
KEYCLOAK_URL=${KEYCLOAK_URL}
KEYCLOAK_REALM=${KEYCLOAK_REALM}
KEYCLOAK_CLIENT_ID=${KEYCLOAK_CLIENT_ID}
KEYCLOAK_CLIENT_SECRET=${KEYCLOAK_CLIENT_SECRET}
KEYCLOAK_USER=admin
KEYCLOAK_PASSWORD=admin
KEYCLOAK_ADMIN_URL=${KEYCLOAK_URL}/admin/realms/${KEYCLOAK_REALM}
KEYCLOAK_LOGIN_URL=${KEYCLOAK_URL}/realms/master/protocol/openid-connect/token
KAFKA_BROKER=${KAFKA_BROKER}
KAFKA_CLIENT_ID=user-service
KAFKA_CONSUMER_GROUP_ID=user-consumer
CACHE_TTL=5
CACHE_HOST=${REDIS_HOST}
CACHE_PORT=${REDIS_PORT}
CACHE_MAX=100
NEO4J_HOST=${NEO4J_HOST}
NEO4J_PORT=${NEO4J_PORT}
NEO4J_SCHEME=${NEO4J_SCHEME}
NEO4J_USERNAME=${NEO4J_USER}
NEO4J_PASSWORD=${NEO4J_PASS}
NEO4J_DATABASE=${NEO4J_DB}
ASSET_URL=http://localhost:3012
STRUCTURE_URL=http://localhost:3010/structure
WORKSPACE_URL=http://localhost:3011
USER_URL=http://localhost:3013
SPARE_URL=http://localhost:3014/spare
MINIO_URL=http://localhost:3016
USER_APP_PORT=3013
NOVU_API_KEY=
TIMEZONE_URL=
SUPERSET_URL=
SUPERSET_USERNAME=
SUPERSET_PASSWORD=
SUPERSET_NAME=
SUPERSET_LASTNAME=
SUPERSET_PROVIDER=" "Users Server"

# ─────────────────────────────────────────────────
# WorkOrder Server
# ─────────────────────────────────────────────────
echo -e "\n${BLUE}📦 WorkOrder Server${NC}"
create_env_if_not_exists "$SCRIPT_DIR/WorkOrder/Server/.env" "\
DATABASE_LINK=mongodb://${MONGO_USER}:${MONGO_PASS}@${MONGO_HOST}:${MONGO_PORT}
DB_USER=${MONGO_USER}
DB_PASS=${MONGO_PASS}
USER_DB_NAME=workorder
JAEGER_HOST=
KEYCLOAK_URL=${KEYCLOAK_URL}
KEYCLOAK_REALM=${KEYCLOAK_REALM}
KEYCLOAK_CLIENT_ID=${KEYCLOAK_CLIENT_ID}
KEYCLOAK_CLIENT_SECRET=${KEYCLOAK_CLIENT_SECRET}
KAFKA_BROKER=${KAFKA_BROKER}
KAFKA_CLIENT_ID=workorder-service
KAFKA_CONSUMER_GROUP_ID=workorder-consumer
CACHE_TTL=5
CACHE_HOST=${REDIS_HOST}
CACHE_PORT=${REDIS_PORT}
CACHE_MAX=100
NEO4J_HOST=${NEO4J_HOST}
NEO4J_PORT=${NEO4J_PORT}
NEO4J_SCHEME=${NEO4J_SCHEME}
NEO4J_USERNAME=${NEO4J_USER}
NEO4J_PASSWORD=${NEO4J_PASS}
NEO4J_DATABASE=${NEO4J_DB}
ASSET_URL=http://localhost:3012
STRUCTURE_URL=http://localhost:3010/structure
WORKSPACE_URL=http://localhost:3011
CONTACT_URL=http://localhost:3010/contact
USER_URL=http://localhost:3013
MINIO_URL=http://localhost:3016
WINFORM_URL=http://localhost:3011
TASK_URL=http://localhost:3011
WORKORDER_APP_PORT=3011
KEYCLOAK_ADMIN_URL=${KEYCLOAK_URL}/admin/realms/${KEYCLOAK_REALM}
GET_TYPE_ARRAY_URL=http://localhost:3012/type/findAll
GET_TYPE_URL=http://localhost:3012/type
GET_SYSTEM_ARRAY_URL=http://localhost:3012/system/findAll
GET_SYSTEM_URL=http://localhost:3012/system
GET_STRUCTURE_ARRAY_URL=http://localhost:3010/structure/findAll
GET_STRUCTURE_PARENTS_URL=http://localhost:3010/structure/parents
GET_STRUCTURE_URL=http://localhost:3010/structure
GET_COMPONENT_URL=http://localhost:3012/component/identifier
GET_SPARE_URL=http://localhost:3014/spare
GET_RESOURCES_URL=http://localhost:3012/resources
LIMITED_SEARCH_TYPE_URL=http://localhost:3012/type/limited
LIMITED_SEARCH_SYSTEM_URL=http://localhost:3012/system/limited
LIMITED_SEARCH_STRUCTURE_URL=http://localhost:3010/structure/limited
LIMITED_SEARCH_TYPE_BY_COLUMN_URL=http://localhost:3012/type/limited/column
LIMITED_SEARCH_SYSTEM_BY_COLUMN_URL=http://localhost:3012/system/limited/column
GET_ALL_WAREHOUSES_URL=http://localhost:3014/warehouse/findAll
NOVU_API_KEY=
DMN_ID=
INVENTORY_URL=http://localhost:3013/inventory
FACILITY_URL=http://localhost:3010
WAREHOUSE_URL=http://localhost:3014
MINIO_URL_V2=http://localhost:3016
SPARE_URL=http://localhost:3014/spare
WORKORDER_USER_NAME=
WORKORDER_USER_PASS=
QUEUE_NAME=workorder-queue
WINTEGRATION_YYS_URL=
YYS_REQUEST_UPDATE_URL=
YYS_API_KEY=
YYS_BASIC_KEY=
CHECK_SPARE_URL=http://localhost:3014/spare/check/virtual/and/find/spare
TRACE_ENDPOINT=
APP_NAME=Workorder_Service
LOKI_ENDPOINT=" "WorkOrder Server"

# ─────────────────────────────────────────────────
# Employee Server
# ─────────────────────────────────────────────────
echo -e "\n${BLUE}📦 Employee Server${NC}"
create_env_if_not_exists "$SCRIPT_DIR/Employee/Server/.env" "\
DATABASE_LINK=mongodb://${MONGO_USER}:${MONGO_PASS}@${MONGO_HOST}:${MONGO_PORT}
DB_USER=${MONGO_USER}
DB_PASS=${MONGO_PASS}
USER_DB_NAME=employee
JAEGER_HOST=
KEYCLOAK_URL=${KEYCLOAK_URL}
KEYCLOAK_REALM=${KEYCLOAK_REALM}
KEYCLOAK_CLIENT_ID=${KEYCLOAK_CLIENT_ID}
KEYCLOAK_CLIENT_SECRET=${KEYCLOAK_CLIENT_SECRET}
KAFKA_BROKER=${KAFKA_BROKER}
KAFKA_CLIENT_ID=employee-service
KAFKA_CONSUMER_GROUP_ID=employee-consumer
CACHE_TTL=5
CACHE_HOST=${REDIS_HOST}
CACHE_PORT=${REDIS_PORT}
CACHE_MAX=100
NEO4J_HOST=${NEO4J_HOST}
NEO4J_PORT=${NEO4J_PORT}
NEO4J_SCHEME=${NEO4J_SCHEME}
NEO4J_USERNAME=${NEO4J_USER}
NEO4J_PASSWORD=${NEO4J_PASS}
NEO4J_DATABASE=${NEO4J_DB}
ASSET_URL=http://localhost:3012
STRUCTURE_URL=http://localhost:3010/structure
WORKSPACE_URL=http://localhost:3011
CONTACT_URL=http://localhost:3010/contact
USER_URL=http://localhost:3013
MINIO_URL=http://localhost:3016
WINFORM_URL=http://localhost:3011
TASK_URL=http://localhost:3011
EMPLOYEE_APP_PORT=3015
KEYCLOAK_ADMIN_URL=${KEYCLOAK_URL}/admin/realms/${KEYCLOAK_REALM}
NOVU_API_KEY=
DMN_ID=
INVENTORY_URL=http://localhost:3013/inventory
FACILITY_URL=http://localhost:3010
WAREHOUSE_URL=http://localhost:3014
MINIO_URL_V2=http://localhost:3016
SPARE_URL=http://localhost:3014/spare
EMPLOYEE_USER_NAME=
EMPLOYEE_USER_PASS=
QUEUE_NAME=employee-queue
TRACE_ENDPOINT=
APP_NAME=Employee_Service
LOKI_ENDPOINT=" "Employee Server"

# ─────────────────────────────────────────────────
# Announcement Server
# ─────────────────────────────────────────────────
echo -e "\n${BLUE}📦 Announcement Server${NC}"
create_env_if_not_exists "$SCRIPT_DIR/Announcement/Server/.env" "\
DATABASE_LINK=mongodb://${MONGO_USER}:${MONGO_PASS}@${MONGO_HOST}:${MONGO_PORT}
DB_USER=${MONGO_USER}
DB_PASS=${MONGO_PASS}
USER_DB_NAME=announcement
JAEGER_HOST=
KEYCLOAK_URL=${KEYCLOAK_URL}
KEYCLOAK_REALM=${KEYCLOAK_REALM}
KEYCLOAK_CLIENT_ID=${KEYCLOAK_CLIENT_ID}
KEYCLOAK_CLIENT_SECRET=${KEYCLOAK_CLIENT_SECRET}
KAFKA_BROKER=${KAFKA_BROKER}
KAFKA_CLIENT_ID=announcement-service
KAFKA_CONSUMER_GROUP_ID=announcement-consumer
CACHE_TTL=5
CACHE_HOST=${REDIS_HOST}
CACHE_PORT=${REDIS_PORT}
CACHE_MAX=100
NEO4J_HOST=${NEO4J_HOST}
NEO4J_PORT=${NEO4J_PORT}
NEO4J_SCHEME=${NEO4J_SCHEME}
NEO4J_USERNAME=${NEO4J_USER}
NEO4J_PASSWORD=${NEO4J_PASS}
NEO4J_DATABASE=${NEO4J_DB}
ASSET_URL=http://localhost:3012
STRUCTURE_URL=http://localhost:3010/structure
WORKSPACE_URL=http://localhost:3011
CONTACT_URL=http://localhost:3010/contact
USER_URL=http://localhost:3013
MINIO_URL=http://localhost:3016
WINFORM_URL=http://localhost:3011
TASK_URL=http://localhost:3011
WORKORDER_APP_PORT=3017
KEYCLOAK_ADMIN_URL=${KEYCLOAK_URL}/admin/realms/${KEYCLOAK_REALM}
NOVU_API_KEY=
FACILITY_URL=http://localhost:3010
WAREHOUSE_URL=http://localhost:3014" "Announcement Server"

# ─────────────────────────────────────────────────
# NotificationService Server
# ─────────────────────────────────────────────────
echo -e "\n${BLUE}📦 NotificationService Server${NC}"
create_env_if_not_exists "$SCRIPT_DIR/NotificationService/Server/.env" "\
DATABASE_LINK=mongodb://${MONGO_USER}:${MONGO_PASS}@${MONGO_HOST}:${MONGO_PORT}
DB_USER=${MONGO_USER}
DB_PASS=${MONGO_PASS}
USER_DB_NAME=notification
JAEGER_HOST=
KEYCLOAK_URL=${KEYCLOAK_URL}
KEYCLOAK_REALM=${KEYCLOAK_REALM}
KEYCLOAK_CLIENT_ID=${KEYCLOAK_CLIENT_ID}
KEYCLOAK_CLIENT_SECRET=${KEYCLOAK_CLIENT_SECRET}
KAFKA_BROKER=${KAFKA_BROKER}
KAFKA_CLIENT_ID=notification-service
KAFKA_CONSUMER_GROUP_ID=notification-consumer
CACHE_TTL=5
CACHE_HOST=${REDIS_HOST}
CACHE_PORT=${REDIS_PORT}
CACHE_MAX=100
NOTIFICATION_APP_PORT=3018" "NotificationService Server"

# ─────────────────────────────────────────────────
# SiteManagement Server
# ─────────────────────────────────────────────────
echo -e "\n${BLUE}📦 SiteManagement Server${NC}"
create_env_if_not_exists "$SCRIPT_DIR/SiteManagement/Server/.env" "\
DATABASE_LINK=mongodb://${MONGO_USER}:${MONGO_PASS}@${MONGO_HOST}:${MONGO_PORT}
DB_USER=${MONGO_USER}
DB_PASS=${MONGO_PASS}
USER_DB_NAME=sitemanagement
JAEGER_HOST=
KEYCLOAK_URL=${KEYCLOAK_URL}
KEYCLOAK_REALM=${KEYCLOAK_REALM}
KEYCLOAK_CLIENT_ID=${KEYCLOAK_CLIENT_ID}
KEYCLOAK_CLIENT_SECRET=${KEYCLOAK_CLIENT_SECRET}
KAFKA_BROKER=${KAFKA_BROKER}
KAFKA_CLIENT_ID=sitemanagement-service
KAFKA_CONSUMER_GROUP_ID=sitemanagement-consumer
CACHE_TTL=5
CACHE_HOST=${REDIS_HOST}
CACHE_PORT=${REDIS_PORT}
CACHE_MAX=100
NEO4J_HOST=${NEO4J_HOST}
NEO4J_PORT=${NEO4J_PORT}
NEO4J_SCHEME=${NEO4J_SCHEME}
NEO4J_USERNAME=${NEO4J_USER}
NEO4J_PASSWORD=${NEO4J_PASS}
NEO4J_DATABASE=${NEO4J_DB}
ASSET_URL=http://localhost:3012
STRUCTURE_URL=http://localhost:3010/structure
WORKSPACE_URL=http://localhost:3011
CONTACT_URL=http://localhost:3010/contact
USER_URL=http://localhost:3013
MINIO_URL=http://localhost:3016
WINFORM_URL=http://localhost:3011
TASK_URL=http://localhost:3011
EMPLOYEE_APP_PORT=3020
KEYCLOAK_ADMIN_URL=${KEYCLOAK_URL}/admin/realms/${KEYCLOAK_REALM}
NOVU_API_KEY=
FACILITY_URL=http://localhost:3010
WAREHOUSE_URL=http://localhost:3014
MINIO_URL_V2=http://localhost:3016
SPARE_URL=http://localhost:3014/spare" "SiteManagement Server"

# ─────────────────────────────────────────────────
# Minio Server (App)
# ─────────────────────────────────────────────────
echo -e "\n${BLUE}📦 Minio Server (App)${NC}"
create_env_if_not_exists "$SCRIPT_DIR/Minio/Server/.env" "\
MINIO_BUCKET=${MINIO_BUCKET}
MINIO_ENDPOINT=${MINIO_ENDPOINT}
MINIO_PORT=${MINIO_PORT}
MINIO_ACCESS_KEY=${MINIO_ACCESS_KEY}
MINIO_SECRET_KEY=${MINIO_SECRET_KEY}
KAFKA_BROKER=${KAFKA_BROKER}
KAFKA_CLIENT_ID=minio-service
KAFKA_CONSUMER_GROUP_ID=minio-consumer
NOVU_API_KEY=
MINIO_APP_PORT=3016" "Minio Server"

# ─────────────────────────────────────────────────
# Warehouse Server
# ─────────────────────────────────────────────────
echo -e "\n${BLUE}📦 Warehouse Server${NC}"
create_env_if_not_exists "$SCRIPT_DIR/Warehouse/Server/.env" "\
DATABASE_LINK=mongodb://${MONGO_USER}:${MONGO_PASS}@${MONGO_HOST}:${MONGO_PORT}
DB_USER=${MONGO_USER}
DB_PASS=${MONGO_PASS}
USER_DB_NAME=warehouse
JAEGER_HOST=
KEYCLOAK_URL=${KEYCLOAK_URL}
KEYCLOAK_REALM=${KEYCLOAK_REALM}
KEYCLOAK_CLIENT_ID=${KEYCLOAK_CLIENT_ID}
KEYCLOAK_CLIENT_SECRET=${KEYCLOAK_CLIENT_SECRET}
KAFKA_BROKER=${KAFKA_BROKER}
KAFKA_CLIENT_ID=warehouse-service
KAFKA_CONSUMER_GROUP_ID=warehouse-consumer
CACHE_TTL=5
CACHE_HOST=${REDIS_HOST}
CACHE_PORT=${REDIS_PORT}
CACHE_MAX=100
NEO4J_HOST=${NEO4J_HOST}
NEO4J_PORT=${NEO4J_PORT}
NEO4J_SCHEME=${NEO4J_SCHEME}
NEO4J_USERNAME=${NEO4J_USER}
NEO4J_PASSWORD=${NEO4J_PASS}
NEO4J_DATABASE=${NEO4J_DB}
WAREHOUSE_APP_PORT=3014
MINIO_URL=http://localhost:3016
NOVU_API_KEY=" "Warehouse Server"

# ─────────────────────────────────────────────────
# wintegration Server
# ─────────────────────────────────────────────────
echo -e "\n${BLUE}📦 wintegration Server${NC}"
create_env_if_not_exists "$SCRIPT_DIR/wintegration/Server/.env" "\
DATABASE_LINK=mongodb://${MONGO_USER}:${MONGO_PASS}@${MONGO_HOST}:${MONGO_PORT}
DB_USER=${MONGO_USER}
DB_PASS=${MONGO_PASS}
USER_DB_NAME=wintegration
INTEGRATION_DB_NAME=integration
JAEGER_HOST=
KEYCLOAK_URL=${KEYCLOAK_URL}
KEYCLOAK_REALM=${KEYCLOAK_REALM}
KEYCLOAK_CLIENT_ID=${KEYCLOAK_CLIENT_ID}
KEYCLOAK_CLIENT_SECRET=${KEYCLOAK_CLIENT_SECRET}
KAFKA_BROKER=${KAFKA_BROKER}
KAFKA_CLIENT_ID=wintegration-service
KAFKA_CONSUMER_GROUP_ID=wintegration-consumer
CACHE_TTL=5
CACHE_HOST=${REDIS_HOST}
CACHE_PORT=${REDIS_PORT}
CACHE_MAX=100
NEO4J_HOST=${NEO4J_HOST}
NEO4J_PORT=${NEO4J_PORT}
NEO4J_SCHEME=${NEO4J_SCHEME}
NEO4J_USERNAME=${NEO4J_USER}
NEO4J_PASSWORD=${NEO4J_PASS}
NEO4J_DATABASE=${NEO4J_DB}
WINTEGRATION_APP_PORT=3019
MINIO_URL=http://localhost:3016
NOVU_API_KEY=" "wintegration Server"

echo ""
echo -e "${GREEN}════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  ✅ Tüm .env dosyaları başarıyla oluşturuldu!${NC}"
echo -e "${GREEN}════════════════════════════════════════════════${NC}"
echo ""
echo -e "${BLUE}Sonraki Adımlar:${NC}"
echo -e "  1. Docker altyapıyı başlat:  ${YELLOW}docker compose up -d${NC}"
echo -e "  2. Keycloak realm oluştur:    ${YELLOW}http://localhost:8080 (admin/admin)${NC}"
echo -e "  3. Servisleri başlat:         Her Server dizininde ${YELLOW}npm install && npm run start:dev${NC}"
echo -e "  4. Frontend'i başlat:         ${YELLOW}cd Facility/Client && npm install && npm start${NC}"
echo ""
