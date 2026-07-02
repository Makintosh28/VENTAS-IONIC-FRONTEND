pipeline {
    agent any

    environment {
        NODE_VERSION = '22.14.0'
        BUILD_DIR = 'www'
        DEPLOY_DIR = 'deploy'
    }

    stages {
        // ============================================
        // STAGE 1: CLONAR REPOSITORIO
        // ============================================
        stage('Checkout') {
            steps {
                echo '============================================'
                echo 'Clonando repositorio...'
                echo '============================================'
                
                cleanWs()
                
                git branch: 'main', 
                    url: 'https://github.com/INVENTARIO-APP-IONIC/INVENTARIO-APP-FRONTEND.git'
                
                echo 'Repositorio clonado correctamente'
                echo "Directorio actual: ${pwd()}"
                
                // Ver archivos (comando Windows)
                bat 'dir'
            }
        }

        // ============================================
        // STAGE 2: INSTALAR DEPENDENCIAS
        // ============================================
        stage('Install Dependencies') {
            steps {
                echo '============================================'
                echo 'Instalando dependencias...'
                echo '============================================'
                
                script {
                    echo "Node version:"
                    bat 'node --version'
                    echo "NPM version:"
                    bat 'npm --version'
                }
                
                bat '''
                    echo "Instalando dependencias..."
                    npm install --legacy-peer-deps
                    echo "Dependencias instaladas correctamente"
                '''
            }
        }

        // ============================================
        // STAGE 3: CONFIGURAR ENTORNO (SUPABASE)
        // ============================================
        stage('Setup Environment') {
            steps {
                echo '============================================'
                echo 'Configurando variables de entorno...'
                echo '============================================'
                
                script {
                    def envContent = """
export const environment = {
  production: false,
  supabase: {
    url: '${env.SUPABASE_URL}',
    key: '${env.SUPABASE_KEY}'
  }
};
"""
                    
                    def envProdContent = """
export const environment = {
  production: true,
  supabase: {
    url: '${env.SUPABASE_URL}',
    key: '${env.SUPABASE_KEY}'
  }
};
"""
                    
                    // Crear directorio con Windows
                    bat 'if not exist src\\environments mkdir src\\environments'
                    
                    writeFile file: 'src/environments/environment.ts', text: envContent
                    writeFile file: 'src/environments/environment.prod.ts', text: envProdContent
                    
                    echo 'Archivos de entorno creados correctamente'
                    
                    // Verificar
                    bat 'type src\\environments\\environment.ts'
                }
            }
        }

        // ============================================
        // STAGE 4: BUILD
        // ============================================
        stage('Build') {
            steps {
                echo '============================================'
                echo 'Construyendo aplicacion...'
                echo '============================================'
                
                script {
                    try {
                        bat '''
                            echo "Construyendo con configuracion de produccion..."
                            npx ng build --configuration=production --base-href=/
                            echo "Build de produccion exitoso"
                        '''
                    } catch (Exception e) {
                        echo 'Build de produccion fallo, intentando con desarrollo...'
                        bat '''
                            echo "Construyendo con configuracion de desarrollo..."
                            npx ng build --configuration=development --base-href=/
                            echo "Build de desarrollo exitoso"
                        '''
                    }
                }
            }
            post {
                success {
                    echo 'Build exitoso'
                    
                    script {
                        if (fileExists('www')) {
                            echo 'Directorio www encontrado'
                            archiveArtifacts artifacts: 'www/**/*'
                            echo 'Artifacts archivados'
                        } else {
                            echo 'Directorio www no encontrado'
                        }
                    }
                }
                failure {
                    echo 'Build fallo'
                }
            }
        }

        // ============================================
        // STAGE 5: DESPLEGAR
        // ============================================
        stage('Deploy') {
            steps {
                echo '============================================'
                echo 'Desplegando archivos...'
                echo '============================================'
                
                bat '''
                    echo "Creando directorio deploy..."
                    if not exist deploy mkdir deploy
                    
                    echo "Copiando archivos desde www/ a deploy/..."
                    xcopy /E /I /Y www deploy
                    
                    echo "Archivos desplegados en deploy/"
                '''
            }
            post {
                success {
                    echo 'Despliegue completado'
                    archiveArtifacts artifacts: 'deploy/**/*'
                }
                failure {
                    echo 'Error en el despliegue'
                }
            }
        }
    }

    // ============================================
    // POST - ACCIONES FINALES
    // ============================================
    post {
        success {
            echo '============================================'
            echo 'PIPELINE EXITOSO'
            echo '============================================'
            echo 'La aplicacion se construyo correctamente'
            echo 'Los archivos estan en: www/ y deploy/'
        }
        failure {
            echo '============================================'
            echo 'PIPELINE FALLO'
            echo '============================================'
            echo 'Revisa los logs para encontrar el error'
        }
        always {
            echo 'Limpiando workspace...'
            cleanWs()
        }
    }
}