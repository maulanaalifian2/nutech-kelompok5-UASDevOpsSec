pipeline {
    agent any

    tools {
        nodejs 'NodeJS-18'
    }

    environment {
        DISCORD_WEBHOOK = credentials('discord-webhook')
    }

    stages {
        stage('1. Checkout') {
            steps {
                checkout scm
                echo 'Source code berhasil diambil.'
            }
            post {
                failure {
                    echo 'Gagal melakukan Checkout.'
                }
            }
        }

        stage('2. Build') {
            steps {
                sh 'npm ci'
                echo 'Dependencies berhasil di-install.'
            }
            post {
                failure {
                    echo 'Build atau instalasi dependencies gagal.'
                }
            }
        }

        stage('3. Unit Test') {
            steps {
                sh 'npm run test:ci'
                echo 'Unit test dan coverage berhasil.'
            }
            post {
                failure {
                    echo 'Unit test gagal atau coverage di bawah 70%.'
                }
            }
        }

        stage('4. SAST - SonarQube') {
            steps {
                script {
                    def scannerHome = tool 'SonarScanner'

                    withSonarQubeEnv('SonarQube') {
                        sh "${scannerHome}/bin/sonar-scanner"
                    }

                    timeout(time: 5, unit: 'MINUTES') {
                        def qualityGate = waitForQualityGate()

                        if (qualityGate.status != 'OK') {
                            error "Quality Gate gagal: ${qualityGate.status}"
                        }
                    }
                }
            }
            post {
                failure {
                    echo 'SonarQube Analysis atau Quality Gate gagal.'
                }
            }
        }

        stage('5. Archive Artifact') {
            steps {
                archiveArtifacts(
                    artifacts: 'coverage/**',
                    fingerprint: true
                )
                echo 'Artifact coverage berhasil diarsipkan.'
            }
            post {
                failure {
                    echo 'Gagal mengarsipkan artifact.'
                }
            }
        }
    }

    post {
        success {
            echo 'CI Pipeline berhasil!'

            discordSend(
                description: "Build berhasil dijalankan.\nJob: ${env.JOB_NAME}\nBuild: #${env.BUILD_NUMBER}",
                footer: 'NuTech E-Commerce - DevOpsSec UAS',
                link: env.BUILD_URL,
                result: 'SUCCESS',
                title: 'Jenkins CI - SUCCESS',
                webhookURL: env.DISCORD_WEBHOOK
            )
        }

        failure {
            echo 'CI Pipeline gagal. Periksa log build.'

            discordSend(
                description: "Build gagal dijalankan.\nJob: ${env.JOB_NAME}\nBuild: #${env.BUILD_NUMBER}\nSilakan periksa Console Output.",
                footer: 'NuTech E-Commerce - DevOpsSec UAS',
                link: env.BUILD_URL,
                result: 'FAILURE',
                title: 'Jenkins CI - FAILURE',
                webhookURL: env.DISCORD_WEBHOOK
            )
        }
    }
}
