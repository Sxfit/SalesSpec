# 进入前端目录
cd .
# 输出node版本
node -v
# 安装依赖
pnpm install

# 前端构建
pnpm build:test

DEPLOY_DIR="deploy/test"
# 将构建生成的静态文件copy到deploy目录，提升docker构建速度
rm -rf ${DEPLOY_DIR}/build && rsync -rv build/ ${DEPLOY_DIR}/build

# 进入deploy目录
cd $DEPLOY_DIR

# 构建docker镜像
cat Dockerfile
docker build --no-cache -t test-harbor.suixingpay.com/app/${JOB_BASE_NAME}:${BUILD_ID} -f Dockerfile .
docker push test-harbor.suixingpay.com/app/${JOB_BASE_NAME}:${BUILD_ID}

# deploy发布
sed -i "s/NAMESPACE_NAME/front-center/g" deployment.yaml
sed -i "s/JOB_BASE_NAME/${JOB_BASE_NAME}/g" deployment.yaml
sed -i "s/BUILD_ID/${BUILD_ID}/g" deployment.yaml
cat deployment.yaml
kubectl apply -f deployment.yaml

# 删除镜像
docker rmi test-harbor.suixingpay.com/app/${JOB_BASE_NAME}:${BUILD_ID}
