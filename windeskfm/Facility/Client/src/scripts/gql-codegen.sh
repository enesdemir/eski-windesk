#!/bin/sh
blue=$(tput setaf 4)
normal=$(tput sgr0)

# Function to fetch schema for a specific service
fetch_schema() {
    local service=$1
    local port=$2
    
    npx get-graphql-schema http://localhost:$port/graphql > ../../codegen_config/schemas/$service.graphql
    echo "Fetched $service Micro Service 🟢"
    npx get-graphql-schema http://localhost:$port/general-graphql > ../../codegen_config/schemas/$service.general.graphql
    echo "Fetched $service's general endpoint 🟢"
}

# Function to run codegen for a specific service
run_codegen() {
    local service=$1
    npx graphql-codegen --config codegen_config/codegen.$service.yml
    npx graphql-codegen --config codegen_config/codegen.$service.general.yml
}

# Function to remove hooks for a specific service
remove_hooks() {
    local service=$1
    rm -rf */$service/*.hooks.tsx
}

# Get the service parameter (if any)
service_param=$1

# Function to process a specific service
process_service() {
    local service=$1
    local port=$2
    local should_fetch=$3
    
    if [ "$should_fetch" = "true" ]; then
        fetch_schema "$service" "$port"
    fi
    
    remove_hooks "$service"
    cd ..
    cd ..
    run_codegen "$service"
    cd src/graphql
}

cd $(dirname "$0")
cd ../graphql

# Ask for schema fetching only once
should_fetch="false"
printf "%40s\n" "↪️  Would you like to auto-refresh the SDLs? ${blue} [y/N] ${normal}"
read answer
if [ "$answer" != "${answer#[Yy]}" ] ;then 
    should_fetch="true"
fi

# Process services based on parameter
if [ -z "$service_param" ]; then
    # Process all services
    process_service "facility" "3010" "$should_fetch"
    process_service "user" "3012" "$should_fetch"
    process_service "asset" "3014" "$should_fetch"
    process_service "workorder" "3015" "$should_fetch"
    process_service "announcement" "3018" "$should_fetch"
    process_service "notification" "3017" "$should_fetch"
    process_service "employee" "3020" "$should_fetch"
    process_service "site" "3021" "$should_fetch"
    process_service "warehouse" "3030" "$should_fetch"
else
    # Process specific service
    case "$service_param" in
        "facility")
            process_service "facility" "3010" "$should_fetch"
            ;;
        "user")
            process_service "user" "3012" "$should_fetch"
            ;;
        "asset")
            process_service "asset" "3014" "$should_fetch"
            ;;
        "workorder")
            process_service "workorder" "3015" "$should_fetch"
            ;;
        "announcement")
            process_service "announcement" "3018" "$should_fetch"
            ;;
        "notification")
            process_service "notification" "3017" "$should_fetch"
            ;;
        "employee")
            process_service "employee" "3020" "$should_fetch"
            ;;
             "site")
            process_service "site" "3021" "$should_fetch"
            ;;
        "warehouse")
            process_service "warehouse" "3030" "$should_fetch"
            ;;
        *)
            echo "Error: Unknown service '$service_param'"
            echo "Available services: facility, user, asset, workorder, announcement, notification, employee, site, warehouse"
            exit 1
            ;;
    esac
fi
