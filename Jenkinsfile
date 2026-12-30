pipeline {
    agent any

    tools {
        nodejs 'NodeJS-18'
    }

    environment {
        SONAR_PROJECT_KEY = 'nutech-ecommerce'
    }

    stages {
        stage('1. Checkout') {
            steps {
                checkout scm
                echo 'Source code berhasil diambil.'
            }
        }

        stage('2. Install Dependencies') {
            steps {
                sh 'npm ci'
            }
        }

        stage('3. Unit Testing') {
            steps {
                sh 'npm test -- --runInBand'
            }
        }

        stage('4. Code Coverage') {
            steps {
                sh 'test -f coverage/lcov.info'
                echo 'Laporan coverage berhasil dibuat.'
            }
        }

        stage('5. SonarQube Analysis') {
            steps {
                script {
                    def scannerHome = tool 'SonarScanner'

                    withSonarQubeEnv('SonarQube') {
                        sh """
                            ${scannerHome}/bin/sonar-scanner \
                            -Dsonar.projectKey=${SONAR_PROJECT_KEY} \
                            -Dsonar.projectName=NuTech-E-Commerce \
                            -Dsonar.sources=src \
                            -Dsonar.tests=tests \
                            -Dsonar.test.inclusions=tests/**/*.test.js \
                            -Dsonar.javascript.lcov.reportPaths=coverage/lcov.info \
                            -Dsonar.sourceEncoding=UTF-8
                        """
                    }
                }
            }
        }
    }

    post {
        success {
            echo 'CI Pipeline berhasil!'
        }
        failure {
            echo 'CI Pipeline gagal. Periksa log build.'
        }
    }
}
