#!/bin/bash

# ============================================================
# WindeskFM - Tüm Servisleri Başlat
# ============================================================
# Kullanım:
#   bash start-all.sh          → Tüm servisleri başlat
#   bash start-all.sh --stop   → Tüm servisleri durdur
#   bash start-all.sh --status → Çalışan servislerin durumu
#   bash start-all.sh --logs   → Tüm logları izle
#   bash start-all.sh --logs facility → Tek servis logu
# ============================================================

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOGS_DIR="$SCRIPT_DIR/.logs"
PIDS_DIR="$SCRIPT_DIR/.pids"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Servis tanımları: "<dizin>|<port>|<açıklama>"
SERVICES=(
    "Facility/Server|3010|Facility Server"
    "WorkOrder/Server|3011|WorkOrder Server"
    "Asset/Server|3012|Asset Server"
    "Users/Server|3013|Users Server"
    "Warehouse/Server|3014|Warehouse Server"
    "Employee/Server|3015|Employee Server"
    "Minio/Server|3016|Minio Server"
    "Announcement/Server|3017|Announcement Server"
    "NotificationService/Server|3018|Notification Server"
    "wintegration/Server|3019|wintegration Server"
    "SiteManagement/Server|3020|SiteManagement Server"
)

# Frontend tanımı
FRONTEND_DIR="Facility/Client"
FRONTEND_PORT="5173"

# ─────────────────────────────────────────────────
# Yardımcı fonksiyonlar
# ─────────────────────────────────────────────────

get_service_key() {
    echo "$1" | tr '/' '_' | tr '[:upper:]' '[:lower:]'
}

ensure_dirs() {
    mkdir -p "$LOGS_DIR" "$PIDS_DIR"
}

print_banner() {
    echo ""
    echo -e "${CYAN}╔══════════════════════════════════════════════════╗${NC}"
    echo -e "${CYAN}║      🏢 WindeskFM - Service Manager              ║${NC}"
    echo -e "${CYAN}╚══════════════════════════════════════════════════╝${NC}"
    echo ""
}

# ─────────────────────────────────────────────────
# npm install (eğer node_modules yoksa)
# ─────────────────────────────────────────────────
install_if_needed() {
    local dir="$1"
    local name="$2"
    local full_path="$SCRIPT_DIR/$dir"

    if [ ! -d "$full_path/node_modules" ]; then
        echo -e "${YELLOW}  📦 $name: node_modules bulunamadı, npm install çalıştırılıyor...${NC}"
        cd "$full_path"
        npm install --legacy-peer-deps --silent 2>&1 | tail -1
        cd "$SCRIPT_DIR"
        echo -e "${GREEN}  ✓  $name: npm install tamamlandı${NC}"
    fi
}

# ─────────────────────────────────────────────────
# Tek bir servisi başlat
# ─────────────────────────────────────────────────
start_service() {
    local dir="$1"
    local port="$2"
    local name="$3"
    local key=$(get_service_key "$dir")
    local full_path="$SCRIPT_DIR/$dir"
    local pid_file="$PIDS_DIR/${key}.pid"
    local log_file="$LOGS_DIR/${key}.log"

    # Zaten çalışıyor mu?
    if [ -f "$pid_file" ]; then
        local existing_pid=$(cat "$pid_file")
        if kill -0 "$existing_pid" 2>/dev/null; then
            echo -e "${YELLOW}  ⚠  $name zaten çalışıyor (PID: $existing_pid, Port: $port)${NC}"
            return
        else
            rm -f "$pid_file"
        fi
    fi

    # node_modules kontrolü
    install_if_needed "$dir" "$name"

    # Servisi arka planda başlat
    echo -e "${BLUE}  🚀 $name başlatılıyor (port: $port)...${NC}"
    cd "$full_path"
    export NODE_OPTIONS='--max-old-space-size=4096 --max-http-header-size=164384'
    nohup npx nest start --watch > "$log_file" 2>&1 &
    local pid=$!
    echo $pid > "$pid_file"
    cd "$SCRIPT_DIR"

    echo -e "${GREEN}  ✓  $name başlatıldı (PID: $pid, Port: $port)${NC}"
}

# ─────────────────────────────────────────────────
# Frontend'i başlat
# ─────────────────────────────────────────────────
start_frontend() {
    local key="frontend"
    local pid_file="$PIDS_DIR/${key}.pid"
    local log_file="$LOGS_DIR/${key}.log"
    local full_path="$SCRIPT_DIR/$FRONTEND_DIR"

    # Zaten çalışıyor mu?
    if [ -f "$pid_file" ]; then
        local existing_pid=$(cat "$pid_file")
        if kill -0 "$existing_pid" 2>/dev/null; then
            echo -e "${YELLOW}  ⚠  Frontend zaten çalışıyor (PID: $existing_pid, Port: $FRONTEND_PORT)${NC}"
            return
        else
            rm -f "$pid_file"
        fi
    fi

    install_if_needed "$FRONTEND_DIR" "Frontend"

    echo -e "${BLUE}  🚀 Frontend başlatılıyor (port: $FRONTEND_PORT)...${NC}"
    cd "$full_path"
    nohup npm start > "$log_file" 2>&1 &
    local pid=$!
    echo $pid > "$pid_file"
    cd "$SCRIPT_DIR"

    echo -e "${GREEN}  ✓  Frontend başlatıldı (PID: $pid, Port: $FRONTEND_PORT)${NC}"
}

# ─────────────────────────────────────────────────
# Tüm servisleri başlat
# ─────────────────────────────────────────────────
start_all() {
    print_banner
    ensure_dirs

    echo -e "${CYAN}─── Backend Servisleri ───${NC}"
    echo ""

    for svc in "${SERVICES[@]}"; do
        IFS='|' read -r dir port name <<< "$svc"
        start_service "$dir" "$port" "$name"
    done

    echo ""
    echo -e "${CYAN}─── Frontend ───${NC}"
    echo ""
    start_frontend

    echo ""
    echo -e "${GREEN}══════════════════════════════════════════════════${NC}"
    echo -e "${GREEN}  ✅ Tüm servisler başlatıldı!${NC}"
    echo -e "${GREEN}══════════════════════════════════════════════════${NC}"
    echo ""
    echo -e "  ${CYAN}Logları izlemek için:${NC}    bash start-all.sh --logs"
    echo -e "  ${CYAN}Durumu görmek için:${NC}     bash start-all.sh --status"
    echo -e "  ${CYAN}Durdurmak için:${NC}         bash start-all.sh --stop"
    echo ""
    echo -e "  ${CYAN}Frontend:${NC}  http://localhost:${FRONTEND_PORT}"
    echo -e "  ${CYAN}Neo4j:${NC}     http://localhost:7474"
    echo -e "  ${CYAN}Keycloak:${NC}  http://localhost:8080"
    echo -e "  ${CYAN}MinIO:${NC}     http://localhost:9001"
    echo -e "  ${CYAN}Kafka UI:${NC}  http://localhost:8090"
    echo ""
}

# ─────────────────────────────────────────────────
# Tüm servisleri durdur
# ─────────────────────────────────────────────────
stop_all() {
    print_banner
    echo -e "${YELLOW}  ⏹  Tüm servisler durduruluyor...${NC}"
    echo ""

    local count=0

    if [ -d "$PIDS_DIR" ]; then
        for pid_file in "$PIDS_DIR"/*.pid; do
            [ -f "$pid_file" ] || continue
            local pid=$(cat "$pid_file")
            local name=$(basename "$pid_file" .pid)

            if kill -0 "$pid" 2>/dev/null; then
                # Ana process ve tüm child process'leri durdur
                pkill -P "$pid" 2>/dev/null || true
                kill "$pid" 2>/dev/null || true
                echo -e "${RED}  ✗  $name durduruldu (PID: $pid)${NC}"
                ((count++))
            else
                echo -e "${YELLOW}  ⚠  $name zaten durmuş${NC}"
            fi
            rm -f "$pid_file"
        done
    fi

    # Kalan node process'leri temizle (nest start ile başlayanlar)
    pkill -f "nest start" 2>/dev/null || true
    pkill -f "ts-node" 2>/dev/null || true

    echo ""
    if [ $count -gt 0 ]; then
        echo -e "${GREEN}  ✅ $count servis durduruldu${NC}"
    else
        echo -e "${YELLOW}  Çalışan servis bulunamadı${NC}"
    fi
    echo ""
}

# ─────────────────────────────────────────────────
# Servis durumlarını göster
# ─────────────────────────────────────────────────
show_status() {
    print_banner
    echo -e "${CYAN}  %-30s %-8s %-8s %-10s${NC}" "SERVİS" "PORT" "PID" "DURUM"
    echo -e "  ────────────────────────────────────────────────────────"

    for svc in "${SERVICES[@]}"; do
        IFS='|' read -r dir port name <<< "$svc"
        local key=$(get_service_key "$dir")
        local pid_file="$PIDS_DIR/${key}.pid"
        local status="${RED}Durmuş${NC}"
        local pid="-"

        if [ -f "$pid_file" ]; then
            pid=$(cat "$pid_file")
            if kill -0 "$pid" 2>/dev/null; then
                status="${GREEN}Çalışıyor${NC}"
            else
                status="${RED}Durmuş${NC}"
                pid="-"
            fi
        fi

        printf "  %-30s %-8s %-8s " "$name" "$port" "$pid"
        echo -e "$status"
    done

    # Frontend
    local fe_pid="-"
    local fe_status="${RED}Durmuş${NC}"
    if [ -f "$PIDS_DIR/frontend.pid" ]; then
        fe_pid=$(cat "$PIDS_DIR/frontend.pid")
        if kill -0 "$fe_pid" 2>/dev/null; then
            fe_status="${GREEN}Çalışıyor${NC}"
        else
            fe_pid="-"
        fi
    fi
    printf "  %-30s %-8s %-8s " "Frontend (Client)" "$FRONTEND_PORT" "$fe_pid"
    echo -e "$fe_status"

    echo ""
}

# ─────────────────────────────────────────────────
# Logları izle
# ─────────────────────────────────────────────────
show_logs() {
    local service_filter="$1"

    if [ -n "$service_filter" ]; then
        local log_file="$LOGS_DIR/${service_filter}*.log"
        local found=$(ls $log_file 2>/dev/null | head -1)
        if [ -n "$found" ]; then
            echo -e "${CYAN}  📋 Log izleniyor: $found${NC}"
            echo -e "${CYAN}  (Ctrl+C ile çıkış)${NC}"
            echo ""
            tail -f "$found"
        else
            echo -e "${RED}  ✗  '$service_filter' için log bulunamadı${NC}"
            echo -e "  Mevcut loglar:"
            ls "$LOGS_DIR"/*.log 2>/dev/null | while read f; do
                echo "    - $(basename "$f" .log)"
            done
        fi
    else
        echo -e "${CYAN}  📋 Tüm loglar izleniyor (Ctrl+C ile çıkış)${NC}"
        echo ""
        tail -f "$LOGS_DIR"/*.log 2>/dev/null || echo -e "${RED}  Henüz log dosyası yok${NC}"
    fi
}

# ─────────────────────────────────────────────────
# Ana akış
# ─────────────────────────────────────────────────
case "${1:-}" in
    --stop|-s)
        stop_all
        ;;
    --status|-st)
        show_status
        ;;
    --logs|-l)
        show_logs "$2"
        ;;
    --help|-h)
        echo ""
        echo "WindeskFM Service Manager"
        echo ""
        echo "Kullanım:"
        echo "  bash start-all.sh              Tüm servisleri başlat"
        echo "  bash start-all.sh --stop       Tüm servisleri durdur"
        echo "  bash start-all.sh --status     Servis durumlarını göster"
        echo "  bash start-all.sh --logs       Tüm logları izle"
        echo "  bash start-all.sh --logs <ad>  Tek servis logunu izle"
        echo ""
        echo "Örnek log isimleri:"
        echo "  facility_server, workorder_server, asset_server,"
        echo "  users_server, frontend"
        echo ""
        ;;
    *)
        start_all
        ;;
esac
