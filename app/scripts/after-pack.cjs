const { join } = require('node:path')

module.exports = async context => {
  if (context.electronPlatformName === 'darwin') {
    const app = join(context.appOutDir, `${context.packager.appInfo.productFilename}.app`)
    require('./mac-helpers.cjs').asciiHelpers(app, context.packager.appInfo.productFilename)
    require('./mac-uuid.cjs').rewriteApp(app)
  } else {
    await require('./linux-launcher.cjs')(context)
  }
}
