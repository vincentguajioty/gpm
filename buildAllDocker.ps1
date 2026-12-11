param([string]$version)

# Construit les 2 images (backend, front), les exporte en .tar puis les retire du Docker local.
# Le script s'arrete a la premiere erreur : aucune image partielle n'est exportee.
# (texte sans accents : Windows PowerShell 5.1 lit les scripts sans BOM en ANSI)

if ([string]::IsNullOrWhiteSpace($version)) {
    Write-Error "Usage : .\buildAllDocker.ps1 -version <numero de version>"
    exit 1
}

function Invoke-Etape([string]$command) {
    Write-Host ">> $command"
    Invoke-Expression $command
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Echec ($LASTEXITCODE) : $command"
        Pop-Location
        exit 1
    }
}

Push-Location $PSScriptRoot

# --pull : recupere la derniere version des images de base (correctifs de securite de Node, Alpine, nginx)
Invoke-Etape ("docker image build --pull --no-cache backend -f backend/Dockerfile -t gpm-bo:" + $version + " -t gpm-bo:latest")
Invoke-Etape ("docker image build --pull --no-cache frontend -f frontend/Dockerfile -t gpm-fo:" + $version + " -t gpm-fo:latest")

Invoke-Etape ("docker save gpm-bo:" + $version + " -o gpm-bo-" + $version + ".tar")
Invoke-Etape ("docker save gpm-fo:" + $version + " -o gpm-fo-" + $version + ".tar")

Invoke-Etape "docker save gpm-bo:latest -o gpm-bo-latest.tar"
Invoke-Etape "docker save gpm-fo:latest -o gpm-fo-latest.tar"

Invoke-Etape ("docker rmi gpm-bo:" + $version + " gpm-fo:" + $version)
Invoke-Etape "docker rmi gpm-bo:latest gpm-fo:latest"

Pop-Location
Write-Host "Images $version construites et exportees."
