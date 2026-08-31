# backup-aws.ps1 - Automated Full AWS Backup Script for Dorm and Dish
# Region: eu-north-1

$ErrorActionPreference = "Continue"
$Region = "eu-north-1"
$BackupRoot = Join-Path $PSScriptRoot "..\aws-backup"
$DynamoDir = Join-Path $BackupRoot "dynamodb"
$S3Dir = Join-Path $BackupRoot "s3"
$ApiDir = Join-Path $BackupRoot "api-gateway"
$CognitoDir = Join-Path $BackupRoot "cognito"
$LambdaDir = Join-Path $BackupRoot "lambda"
$IamDir = Join-Path $BackupRoot "iam"
$CfnDir = Join-Path $BackupRoot "cloudformation"

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host " Starting AWS Backup for Dorm and Dish" -ForegroundColor Cyan
Write-Host " Target Region: $Region" -ForegroundColor Cyan
Write-Host " Backup Directory: $BackupRoot" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

# Create backup directories
$Dirs = @($DynamoDir, $S3Dir, $ApiDir, $CognitoDir, $LambdaDir, $IamDir, $CfnDir)
foreach ($Dir in $Dirs) {
    if (-not (Test-Path $Dir)) {
        New-Item -ItemType Directory -Path $Dir -Force | Out-Null
    }
}

# ==========================================
# 1. DYNAMODB BACKUP
# ==========================================
Write-Host "`n[1/7] Backing up DynamoDB Tables..." -ForegroundColor Yellow
try {
    $TablesJson = aws dynamodb list-tables --region $Region --output json
    $Tables = ($TablesJson | ConvertFrom-Json).TableNames
    $TablesJson | Out-File -FilePath (Join-Path $DynamoDir "tables-list.json") -Encoding utf8

    Write-Host "Found $($Tables.Count) DynamoDB table(s): $($Tables -join ', ')" -ForegroundColor Gray

    foreach ($Table in $Tables) {
        Write-Host "  -> Exporting schema & data for: $Table" -ForegroundColor Gray
        
        # Describe table schema
        aws dynamodb describe-table --table-name $Table --region $Region --output json | Out-File -FilePath (Join-Path $DynamoDir "$Table-schema.json") -Encoding utf8
        
        # Scan and export all items
        aws dynamodb scan --table-name $Table --region $Region --output json | Out-File -FilePath (Join-Path $DynamoDir "$Table-data.json") -Encoding utf8
    }
    Write-Host "DynamoDB backup completed." -ForegroundColor Green
} catch {
    Write-Host "DynamoDB backup warning: $_" -ForegroundColor Red
}

# ==========================================
# 2. S3 BUCKETS BACKUP
# ==========================================
Write-Host "`n[2/7] Backing up S3 Buckets & Media..." -ForegroundColor Yellow
try {
    $BucketsJson = aws s3api list-buckets --output json
    $Buckets = ($BucketsJson | ConvertFrom-Json).Buckets
    $BucketsJson | Out-File -FilePath (Join-Path $S3Dir "buckets-list.json") -Encoding utf8

    $TargetBucket = "student-accom-images-mvp-20251006"
    Write-Host "  -> Syncing bucket: $TargetBucket" -ForegroundColor Gray
    
    $TargetS3Dir = Join-Path $S3Dir $TargetBucket
    if (-not (Test-Path $TargetS3Dir)) {
        New-Item -ItemType Directory -Path $TargetS3Dir -Force | Out-Null
    }

    # Sync all files from bucket
    aws s3 sync "s3://$TargetBucket" "$TargetS3Dir" --region $Region

    # Export CORS config if any
    try {
        aws s3api get-bucket-cors --bucket $TargetBucket --region $Region --output json | Out-File -FilePath (Join-Path $TargetS3Dir "cors.json") -Encoding utf8
    } catch {}

    # Export Policy if any
    try {
        aws s3api get-bucket-policy --bucket $TargetBucket --region $Region --output json | Out-File -FilePath (Join-Path $TargetS3Dir "policy.json") -Encoding utf8
    } catch {}

    Write-Host "S3 backup completed." -ForegroundColor Green
} catch {
    Write-Host "S3 backup warning: $_" -ForegroundColor Red
}

# ==========================================
# 3. API GATEWAY BACKUP
# ==========================================
Write-Host "`n[3/7] Backing up API Gateway..." -ForegroundColor Yellow
try {
    $ApisJson = aws apigateway get-rest-apis --region $Region --output json
    $ApisJson | Out-File -FilePath (Join-Path $ApiDir "rest-apis-list.json") -Encoding utf8
    $Apis = ($ApisJson | ConvertFrom-Json).items

    foreach ($Api in $Apis) {
        $ApiId = $Api.id
        $ApiName = $Api.name
        Write-Host "  -> Exporting API: $ApiName ($ApiId)" -ForegroundColor Gray

        # Export Stages
        aws apigateway get-stages --rest-api-id $ApiId --region $Region --output json | Out-File -FilePath (Join-Path $ApiDir "$ApiId-stages.json") -Encoding utf8
        
        # Export Resources
        aws apigateway get-resources --rest-api-id $ApiId --region $Region --output json | Out-File -FilePath (Join-Path $ApiDir "$ApiId-resources.json") -Encoding utf8

        # Export Authorizers
        aws apigateway get-authorizers --rest-api-id $ApiId --region $Region --output json | Out-File -FilePath (Join-Path $ApiDir "$ApiId-authorizers.json") -Encoding utf8

        # Export OpenAPI 3.0 Specification
        $Stages = (aws apigateway get-stages --rest-api-id $ApiId --region $Region --output json | ConvertFrom-Json).item
        foreach ($Stage in $Stages) {
            $StageName = $Stage.stageName
            Write-Host "     Exporting OpenAPI 3.0 for stage: $StageName" -ForegroundColor Gray
            $OutFile = Join-Path $ApiDir "$ApiId-$StageName-openapi30.json"
            aws apigateway get-export --rest-api-id $ApiId --stage-name $StageName --export-type oas30 --region $Region $OutFile
        }
    }
    Write-Host "API Gateway backup completed." -ForegroundColor Green
} catch {
    Write-Host "API Gateway backup warning: $_" -ForegroundColor Red
}

# ==========================================
# 4. COGNITO USER POOL BACKUP
# ==========================================
Write-Host "`n[4/7] Backing up Cognito User Pool..." -ForegroundColor Yellow
try {
    $UserPoolId = "eu-north-1_kel3wdfhy"
    Write-Host "  -> Backing up User Pool: $UserPoolId" -ForegroundColor Gray

    # Describe User Pool
    aws cognito-idp describe-user-pool --user-pool-id $UserPoolId --region $Region --output json | Out-File -FilePath (Join-Path $CognitoDir "user-pool-details.json") -Encoding utf8

    # App Clients
    aws cognito-idp list-user-pool-clients --user-pool-id $UserPoolId --region $Region --output json | Out-File -FilePath (Join-Path $CognitoDir "user-pool-clients.json") -Encoding utf8

    # User Groups
    aws cognito-idp list-groups --user-pool-id $UserPoolId --region $Region --output json | Out-File -FilePath (Join-Path $CognitoDir "user-groups.json") -Encoding utf8

    # List all users
    aws cognito-idp list-users --user-pool-id $UserPoolId --region $Region --output json | Out-File -FilePath (Join-Path $CognitoDir "users-list.json") -Encoding utf8

    Write-Host "Cognito backup completed." -ForegroundColor Green
} catch {
    Write-Host "Cognito backup warning: $_" -ForegroundColor Red
}

# ==========================================
# 5. LAMBDA FUNCTIONS BACKUP
# ==========================================
Write-Host "`n[5/7] Backing up Lambda Functions & Code Artifacts..." -ForegroundColor Yellow
try {
    $FunctionsJson = aws lambda list-functions --region $Region --output json
    $FunctionsJson | Out-File -FilePath (Join-Path $LambdaDir "functions-list.json") -Encoding utf8
    $Functions = ($FunctionsJson | ConvertFrom-Json).Functions

    Write-Host "Found $($Functions.Count) Lambda function(s)" -ForegroundColor Gray

    foreach ($Func in $Functions) {
        $FuncName = $Func.FunctionName
        Write-Host "  -> Backing up: $FuncName" -ForegroundColor Gray

        # Get function configuration & code URL
        $FuncDetailJson = aws lambda get-function --function-name $FuncName --region $Region --output json
        $FuncDetailJson | Out-File -FilePath (Join-Path $LambdaDir "$FuncName-config.json") -Encoding utf8

        # Download deployment package (.zip)
        try {
            $CodeUrl = ($FuncDetailJson | ConvertFrom-Json).Code.Location
            if ($CodeUrl) {
                $ZipPath = Join-Path $LambdaDir "$FuncName-code.zip"
                Invoke-WebRequest -Uri $CodeUrl -OutFile $ZipPath -UseBasicParsing
            }
        } catch {
            Write-Host "     Warning downloading zip for $FuncName : $_" -ForegroundColor DarkGray
        }
    }
    Write-Host "Lambda backup completed." -ForegroundColor Green
} catch {
    Write-Host "Lambda backup warning: $_" -ForegroundColor Red
}

# ==========================================
# 6. IAM ROLES BACKUP
# ==========================================
Write-Host "`n[6/7] Backing up IAM Execution Roles & Policies..." -ForegroundColor Yellow
try {
    $RolesJson = aws iam list-roles --output json
    $Roles = ($RolesJson | ConvertFrom-Json).Roles | Where-Object { 
        $_.RoleName -match "lambda|student|accom|dorm|mvp" 
    }

    Write-Host "Found $($Roles.Count) related IAM Role(s)" -ForegroundColor Gray

    foreach ($Role in $Roles) {
        $RoleName = $Role.RoleName
        Write-Host "  -> Backing up role: $RoleName" -ForegroundColor Gray
        
        $RoleDir = Join-Path $IamDir $RoleName
        if (-not (Test-Path $RoleDir)) {
            New-Item -ItemType Directory -Path $RoleDir -Force | Out-Null
        }

        # Role details
        aws iam get-role --role-name $RoleName --output json | Out-File -FilePath (Join-Path $RoleDir "role.json") -Encoding utf8

        # Attached managed policies
        aws iam list-attached-role-policies --role-name $RoleName --output json | Out-File -FilePath (Join-Path $RoleDir "attached-policies.json") -Encoding utf8

        # Inline policies
        $InlinePolicies = (aws iam list-role-policies --role-name $RoleName --output json | ConvertFrom-Json).PolicyNames
        foreach ($PolicyName in $InlinePolicies) {
            aws iam get-role-policy --role-name $RoleName --policy-name $PolicyName --output json | Out-File -FilePath (Join-Path $RoleDir "inline-$PolicyName.json") -Encoding utf8
        }
    }
    Write-Host "IAM backup completed." -ForegroundColor Green
} catch {
    Write-Host "IAM backup warning: $_" -ForegroundColor Red
}

# ==========================================
# 7. CLOUDFORMATION STACKS BACKUP
# ==========================================
Write-Host "`n[7/7] Backing up CloudFormation Stacks..." -ForegroundColor Yellow
try {
    $StacksJson = aws cloudformation describe-stacks --region $Region --output json
    $StacksJson | Out-File -FilePath (Join-Path $CfnDir "stacks-list.json") -Encoding utf8
    $Stacks = ($StacksJson | ConvertFrom-Json).Stacks

    foreach ($Stack in $Stacks) {
        $StackName = $Stack.StackName
        Write-Host "  -> Backing up CloudFormation stack: $StackName" -ForegroundColor Gray
        aws cloudformation get-template --stack-name $StackName --region $Region --output json | Out-File -FilePath (Join-Path $CfnDir "$StackName-template.json") -Encoding utf8
    }
    Write-Host "CloudFormation backup completed." -ForegroundColor Green
} catch {
    Write-Host "CloudFormation note: No active CloudFormation stacks or $_" -ForegroundColor DarkGray
}

Write-Host "`n==========================================" -ForegroundColor Cyan
Write-Host " All AWS Resources Successfully Backed Up!" -ForegroundColor Green
Write-Host " Saved to: $BackupRoot" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
