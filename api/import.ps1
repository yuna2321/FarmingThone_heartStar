# 공공데이터포털 CSV 원본은 프로젝트 .tools 폴더에 보관
$ErrorActionPreference="Stop"
function Read-PublicCsv($name){
 $csv=[IO.File]::ReadAllText((Resolve-Path ".tools/$name.csv"),[Text.Encoding]::GetEncoding(949))
 ConvertFrom-Csv $csv
}
$centers=@(Read-PublicCsv 3084537 | ForEach-Object {
 @{region=$_.시도명;area=$_.시군구명;name=$_.센터명;address=$_.주소;phone=$_.전화번호_1;type="상담"}
})
$centers+=@(Read-PublicCsv inc | ForEach-Object {
 @{region="인천광역시";area=$_.군구명;name=$_.시설명;address=$_.주소;phone=$_.전화번호;type="돌봄"}
})
$centers+=@(Read-PublicCsv 15105887 | ForEach-Object {
 @{region="인천광역시";area=($_.주소 -split " ")[1];name=$_.센터명;address=$_.주소;phone=$_.전화번호;type="가족"}
})
$services=@(Read-PublicCsv 15083323 | Where-Object {$_.서비스아이디 -match '(0055|0076|0089|0867|1107|3236|3263|6315|3254)$'} | ForEach-Object {
 @{id=$_.서비스아이디.Substring(7);name=$_.서비스명.Trim();url=$_.서비스URL;summary=$_.서비스요약;phone=$_.대표문의}
})
$services | Format-Table { $_.id },{ $_.name },{ $_.url.Substring(0,24) }
$services | Where-Object {$_.id -match '6315|3263'} | ForEach-Object {$_.summary}
$centers.Count
$centers | Where-Object {!$_.area -or !$_.phone -or !$_.name} | ConvertTo-Json
if($services.Count -ne 9 -or $centers.Count -lt 400){throw 'Check CSV schema'}
@{centers=$centers;services=$services}|ConvertTo-Json -Depth 4 -Compress | Set-Content data/welfare.json -Encoding UTF8
node -e "const fs=require('fs'),p='data/welfare.json';fs.writeFileSync(p,JSON.stringify(require('./'+p)))"
