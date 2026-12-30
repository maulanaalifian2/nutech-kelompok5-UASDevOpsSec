pipeline {
    agent any

    parameters {
        booleanParam(name: 'SIMULATE_PROD_FAILURE', defaultValue: false, description: 'Uji rollback')
    }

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
        stage('6. Deploy Staging') {
            steps {
                sh 'git archive --format=tar.gz -o app.tar.gz HEAD'
                withCredentials([sshUserPrivateKey(credentialsId: 'ansible-ssh-key', keyFileVariable: 'SSH_KEY')]) {
                    sh '''
                        ansible-playbook -i ansible/inventory/staging ansible/deploy.yml \
                          --private-key "$SSH_KEY" -e image_tag="$BUILD_NUMBER"
                    '''
                }
            }
        }
        stage('7. Health Check Staging') {
            steps {
                sh 'sh ci/healthcheck.sh http://172.16.14.48:8081/health'
            }
        }
        stage('8. Production Gate') {
            steps {
                timeout(time: 1, unit: 'HOURS') {
                    input message: 'Approve deploy ke Production?'
                }
            }
        }
        stage('9. Deploy Production') {
            steps {
                withCredentials([sshUserPrivateKey(credentialsId: 'ansible-ssh-key', keyFileVariable: 'SSH_KEY')]) {
                    sh '''
                        ansible-playbook -i ansible/inventory/production ansible/deploy.yml \
                          --private-key "$SSH_KEY" -e image_tag="$BUILD_NUMBER"
                    '''
                }
                sh 'sh ci/healthcheck.sh http://172.16.14.48:8082/health'
                script {
                    if (params.SIMULATE_PROD_FAILURE) { error 'Simulasi kegagalan production' }
                }
                withCredentials([sshUserPrivateKey(credentialsId: 'ansible-ssh-key', keyFileVariable: 'SSH_KEY')]) {
                    sh '''
                        ansible-playbook -i ansible/inventory/production ansible/mark_good.yml \
                          --private-key "$SSH_KEY" -e image_tag="$BUILD_NUMBER"
                    '''
                }
            }
            post {
                failure {
                    echo 'Deploy production gagal, menjalankan rollback'
                    withCredentials([sshUserPrivateKey(credentialsId: 'ansible-ssh-key', keyFileVariable: 'SSH_KEY')]) {
                        sh '''
                            ansible-playbook -i ansible/inventory/production ansible/rollback.yml \
                              --private-key "$SSH_KEY"
                        '''
                    }
                    sh 'sh ci/healthcheck.sh http://172.16.14.48:8082/health'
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
