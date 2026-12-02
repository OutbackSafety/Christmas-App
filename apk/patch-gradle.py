# Adds release signing (from keystore.properties) to the generated Android project.
import sys, re
p = sys.argv[1]; s = open(p).read()
if "keystore.properties" in s: sys.exit(0)
s = s.replace("android {", """def ksProps = new Properties()
ksProps.load(new FileInputStream(rootProject.file("keystore.properties")))

android {
    signingConfigs {
        release {
            storeFile file(ksProps['storeFile'])
            storePassword ksProps['storePassword']
            keyAlias ksProps['keyAlias']
            keyPassword ksProps['keyPassword']
        }
    }""", 1)
s = re.sub(r"(buildTypes\s*\{\s*release\s*\{)", r"\1\n            signingConfig signingConfigs.release", s, count=1)
open(p, "w").write(s)
