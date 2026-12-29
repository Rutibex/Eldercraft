
const MI05WorldKeys=globalThis.MaxxiaData.MI05WorldKeys;
const spriteTypes={
 crawler:[.86,.52], clerk:[.64,1.19], trader:[.7,1.17], porter:[.73,1.16], innkeeper:[.68,1.17],
 chest:[.69,.49], cargo:[.59,.46], pile:[.56,.24], bed:[1.05,.48], book:[.38,.3], key:[.29,.27],
 door:[.84,1.8], sign:[.66,1.02], intake:[.94,1.53], table:[1.75,.76], lantern:[.24,.38], reed:[.66,.55], barrel:[.44,.59]
};
for(const id of Object.keys(items).filter(k=>!/^mi03_90[1-4]$|^MX-LV-|^MX-IT|^MX-UT07C2-(?:green-apple|leek|tomato|garlic|ash-yam|gourd|wild-gourd)(?:-starter)?$/.test(k)))spriteTypes['item:'+id]=[.58,.58];for(const key of MI05WorldKeys)spriteTypes['item:'+key]=[.58,.58];for(const key of ["mi07_141_crimson","mi07_141_indigo","mi07_141_moss","mi07_142_crimson","mi07_142_indigo","mi07_142_moss","mi07_143_crimson","mi07_143_indigo","mi07_143_moss","mi07_144_crimson","mi07_144_indigo","mi07_144_moss","mi07_145_crimson","mi07_145_indigo","mi07_145_moss","mi07_146_crimson","mi07_146_indigo","mi07_146_moss","mi07_147_crimson","mi07_147_indigo","mi07_147_moss","mi07_148_crimson","mi07_148_indigo","mi07_148_moss","mi07_149_crimson","mi07_149_indigo","mi07_149_moss","mi07_150_crimson","mi07_150_indigo","mi07_150_moss","mi07_151_crimson","mi07_151_indigo","mi07_151_moss","mi07_152_crimson","mi07_152_indigo","mi07_152_moss","mi07_153_crimson","mi07_153_indigo","mi07_153_moss","mi07_154_crimson","mi07_154_indigo","mi07_154_moss","mi07_155_crimson","mi07_155_indigo","mi07_155_moss","mi07_156_crimson","mi07_156_indigo","mi07_156_moss","mi07_157_crimson","mi07_157_indigo","mi07_157_moss","mi07_158_crimson","mi07_158_indigo","mi07_158_moss","mi07_159_crimson","mi07_159_indigo","mi07_159_moss","mi07_160_crimson","mi07_160_indigo","mi07_160_moss","mi07_161_crimson","mi07_161_indigo","mi07_161_moss","mi07_162_crimson","mi07_162_indigo","mi07_162_moss","mi07_163_crimson","mi07_163_indigo","mi07_163_moss","mi07_164_crimson","mi07_164_indigo","mi07_164_moss","mi07_165_crimson","mi07_165_indigo","mi07_165_moss","mi07_166_crimson","mi07_166_indigo","mi07_166_moss","mi07_167_crimson","mi07_167_indigo","mi07_167_moss","mi07_168_crimson","mi07_168_indigo","mi07_168_moss","mi07_169_crimson","mi07_169_indigo","mi07_169_moss","mi07_170_crimson","mi07_170_indigo","mi07_170_moss","mi07_171_crimson","mi07_171_indigo","mi07_171_moss","mi07_172_crimson","mi07_172_indigo","mi07_172_moss","mi07_173_crimson","mi07_173_indigo","mi07_173_moss","mi07_174_crimson","mi07_174_indigo","mi07_174_moss","mi07_175_crimson","mi07_175_indigo","mi07_175_moss","mi07_176_crimson","mi07_176_indigo","mi07_176_moss","mi07_177_crimson","mi07_177_indigo","mi07_177_moss","mi07_178_crimson","mi07_178_indigo","mi07_178_moss","mi07_179_crimson","mi07_179_indigo","mi07_179_moss","mi07_180_crimson","mi07_180_indigo","mi07_180_moss","mi07_181_crimson","mi07_181_indigo","mi07_181_moss"])spriteTypes['item:'+key]=[.58,.58];for(const key of ["mi08_182_crimson","mi08_182_indigo","mi08_182_moss","mi08_183_crimson","mi08_183_indigo","mi08_183_moss","mi08_184_crimson","mi08_184_indigo","mi08_184_moss","mi08_185_crimson","mi08_185_indigo","mi08_185_moss","mi08_186_crimson","mi08_186_indigo","mi08_186_moss","mi08_187_crimson","mi08_187_indigo","mi08_187_moss","mi08_188_crimson","mi08_188_indigo","mi08_188_moss","mi08_189_crimson","mi08_189_indigo","mi08_189_moss","mi08_190_crimson","mi08_190_indigo","mi08_190_moss","mi08_191_crimson","mi08_191_indigo","mi08_191_moss","mi08_192_crimson","mi08_192_indigo","mi08_192_moss","mi08_193_crimson","mi08_193_indigo","mi08_193_moss","mi08_194_crimson","mi08_194_indigo","mi08_194_moss","mi08_195_crimson","mi08_195_indigo","mi08_195_moss","mi08_196_crimson","mi08_196_indigo","mi08_196_moss","mi08_197_crimson","mi08_197_indigo","mi08_197_moss","mi08_198_crimson","mi08_198_indigo","mi08_198_moss","mi08_199_crimson","mi08_199_indigo","mi08_199_moss","mi08_200_crimson","mi08_200_indigo","mi08_200_moss","mi08_201_crimson","mi08_201_indigo","mi08_201_moss","mi08_202_crimson","mi08_202_indigo","mi08_202_moss","mi08_203_crimson","mi08_203_indigo","mi08_203_moss","mi08_204_crimson","mi08_204_indigo","mi08_204_moss","mi08_205_crimson","mi08_205_indigo","mi08_205_moss","mi08_206_crimson","mi08_206_indigo","mi08_206_moss","mi08_207_crimson","mi08_207_indigo","mi08_207_moss","mi08_208_crimson","mi08_208_indigo","mi08_208_moss","mi08_209_crimson","mi08_209_indigo","mi08_209_moss","mi08_210_crimson","mi08_210_indigo","mi08_210_moss","mi08_211_crimson","mi08_211_indigo","mi08_211_moss","mi08_212_crimson","mi08_212_indigo","mi08_212_moss","mi08_213_crimson","mi08_213_indigo","mi08_213_moss","mi08_214_crimson","mi08_214_indigo","mi08_214_moss","mi08_215_crimson","mi08_215_indigo","mi08_215_moss","mi08_216_crimson","mi08_216_indigo","mi08_216_moss"])spriteTypes['item:'+key]=[.58,.58];for(const key of ["mi09_i132","mi09_i277","mi09_i287","mi09_b000","mi09_b001","mi09_b002","mi09_b003","mi09_b004","mi09_b005","mi09_b006","mi09_b007","mi09_b008","mi09_b009","mi09_b020","mi09_b021","mi09_b022","mi09_b025","mi09_b026","mi09_b027","mi09_b028","mi09_b029","mi09_b030","mi09_b031","mi09_b032","mi09_b033","mi09_b034","mi09_b035","mi09_b036","mi09_b037","mi09_b038","mi09_b039","mi09_b040","mi09_b041","mi09_b042","mi09_b043","mi09_b044","mi09_b045","mi09_b046","mi09_b047","mi09_b048","mi09_b049","mi09_b050","mi09_b051","mi09_b052","mi09_b053","mi09_b054","mi09_b055","mi09_b056","mi09_b057","mi09_b058","mi09_b059","mi09_b060","mi09_b061","mi09_b062","mi09_b063","mi09_b064","mi09_b065","mi09_b066","mi09_b067","mi09_b068","mi09_b069","mi09_b070","mi09_b071","mi09_b072","mi09_b073","mi09_b074","mi09_b075","mi09_b076","mi09_b077","mi09_b078","mi09_b079","mi09_b080","mi09_b081","mi09_b082","mi09_b083","mi09_b084","mi09_b085","mi09_b086","mi09_b087","mi09_b088","mi09_b089","mi09_b100","mi09_b101","mi09_b102","mi09_b103","mi09_b104","mi09_b105","mi09_b106","mi09_b107","mi09_b108","mi09_b109","mi09_b110","mi09_b111","mi09_b112","mi09_b113"])spriteTypes['item:'+key]=[.48,.48];spriteTypes['item:arrowFlight']=[.24,.24];
for(const key of ["mi10_008","mi10_008_node","mi10_009","mi10_009_node","mi10_010","mi10_010_node","mi10_011","mi10_011_node","mi10_012","mi10_012_node","mi10_013","mi10_013_node","mi10_014","mi10_014_node","mi10_015","mi10_015_node","mi10_016","mi10_016_node","mi10_017","mi10_017_node","mi10_018","mi10_018_node","mi10_019","mi10_019_node","mi10_020","mi10_020_node","mi10_021","mi10_021_node","mi10_022","mi10_022_node","mi10_023","mi10_023_node","mi10_024","mi10_024_node","mi10_025","mi10_025_node","mi10_026","mi10_026_node","mi10_027","mi10_027_node","mi10_028","mi10_028_node","mi10_029","mi10_029_node","mi10_030","mi10_030_node","mi10_031","mi10_031_node","mi10_032","mi10_032_node"])spriteTypes['item:'+key]=key.endsWith('_node')?[.85,.85]:[.43,.43];
for(const key of ["mi11_033","mi11_033_actor","mi11_033_node","mi11_034","mi11_034_actor","mi11_034_node","mi11_035","mi11_035_actor","mi11_035_node","mi11_036","mi11_036_actor","mi11_036_node","mi11_037","mi11_037_actor","mi11_037_node","mi11_038","mi11_038_actor","mi11_038_node","mi11_039","mi11_039_actor","mi11_039_node","mi11_040","mi11_040_actor","mi11_040_node","mi11_041","mi11_041_actor","mi11_041_node","mi11_042","mi11_042_actor","mi11_042_node","mi11_043","mi11_043_actor","mi11_043_node","mi11_044","mi11_044_actor","mi11_044_node","mi11_045","mi11_045_actor","mi11_045_node","mi11_046","mi11_046_actor","mi11_046_node","mi11_047","mi11_047_actor","mi11_047_node","mi11_048","mi11_048_actor","mi11_048_node","mi11_049","mi11_049_actor","mi11_049_node","mi11_050","mi11_050_actor","mi11_050_node","mi11_051","mi11_051_actor","mi11_051_node","mi11_052","mi11_052_actor","mi11_052_node","mi11_053","mi11_053_actor","mi11_053_node","mi11_054","mi11_054_node","mi11_055","mi11_055_node","mi11_056","mi11_057","mi11_058","mi11_059","mi11_059_node","mi11_060","mi11_060_node","mi11_061","mi11_061_actor","mi11_061_node","mi11_062","mi11_062_node","mi11_063","mi11_063_node","mi11_064","mi11_065","mi11_065_node","mi11_066","mi11_066_node","mi11_067","mi11_067_node","mi11_068","mi11_068_node","mi11_069","mi11_069_node","mi11_070","mi11_070_node","mi11_071","mi11_071_node","mi11_072","mi11_072_node","mi11_073","mi11_073_node","mi11_074","mi11_074_node","mi11_075","mi11_075_node","mi11_076","mi11_077","mi11_077_node"])spriteTypes['item:'+key]=key.endsWith('_actor')?[1.15,1.25]:key.endsWith('_node')?[1.0,.8]:[.43,.43];
for(const key of ["mi12_78","mi12_79","mi12_80","mi12_81","mi12_278","mi12_p00","mi12_p01","mi12_p02","mi12_p03","mi12_p04","mi12_p05","mi12_p06","mi12_p07","mi12_p08","mi12_p09","mi12_p10","mi12_p11","mi12_p12","mi12_p13","mi12_p14","mi12_p15","mi12_p16","mi12_p17","mi12_p18","mi12_p19"])spriteTypes['item:'+key]=[.43,.43];
for(const key of ['mi14_soul','mi14_soul_full'])spriteTypes['item:'+key]=[.43,.43];
const MI17WorldPixels={"mi17_000":globalThis.MaxxiaPixels["c8ff84f8dc03e83f66dd11f4"],"mi17_001":globalThis.MaxxiaPixels["3c83727b4f2f39614f7365e4"],"mi17_002":globalThis.MaxxiaPixels["3c83727b4f2f39614f7365e4"],"mi17_003":globalThis.MaxxiaPixels["3598362a4836200df0aa3115"],"mi17_004":globalThis.MaxxiaPixels["ee272475ae54592fa243744a"],"mi17_005":globalThis.MaxxiaPixels["ee272475ae54592fa243744a"],"mi17_006":globalThis.MaxxiaPixels["3c83727b4f2f39614f7365e4"],"mi17_007":globalThis.MaxxiaPixels["3598362a4836200df0aa3115"],"mi17_008":globalThis.MaxxiaPixels["ee272475ae54592fa243744a"],"mi17_009":globalThis.MaxxiaPixels["ee272475ae54592fa243744a"],"mi17_010":globalThis.MaxxiaPixels["3c83727b4f2f39614f7365e4"],"mi17_011":globalThis.MaxxiaPixels["3598362a4836200df0aa3115"],"mi17_012":globalThis.MaxxiaPixels["3c83727b4f2f39614f7365e4"],"mi17_013":globalThis.MaxxiaPixels["3598362a4836200df0aa3115"],"mi17_014":globalThis.MaxxiaPixels["3c83727b4f2f39614f7365e4"],"mi17_015":globalThis.MaxxiaPixels["c8ff84f8dc03e83f66dd11f4"],"mi17_016":globalThis.MaxxiaPixels["3c83727b4f2f39614f7365e4"],"mi17_017":globalThis.MaxxiaPixels["3598362a4836200df0aa3115"],"mi17_018":globalThis.MaxxiaPixels["c8ff84f8dc03e83f66dd11f4"],"mi17_019":globalThis.MaxxiaPixels["65c5d684a1b210b950c8d32b"],"mi17_020":globalThis.MaxxiaPixels["65c5d684a1b210b950c8d32b"],"mi17_021":globalThis.MaxxiaPixels["ee272475ae54592fa243744a"],"mi17_022":globalThis.MaxxiaPixels["3c83727b4f2f39614f7365e4"],"mi17_023":globalThis.MaxxiaPixels["7a16f130e6aa5beda88c9eb6"]};for(const key of Object.keys(MI17WorldPixels))spriteTypes["item:"+key]=[.48,.48];
const MI18WorldPixels={"mi18_082":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_082_full":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_083":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_083_full":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_084":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_084_full":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_085":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_085_full":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_086":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_086_full":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_087":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_087_full":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_088":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_088_full":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_089":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_089_full":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_090":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_090_full":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_091":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_091_full":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_092":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_092_full":globalThis.MaxxiaPixels["cf1e0edd3fb9da05c5e7a602"],"mi18_247":globalThis.MaxxiaPixels["0e6e0ab184963fd7300c5ee6"],"mi18_247_lit":globalThis.MaxxiaPixels["0e6e0ab184963fd7300c5ee6"],"mi18_248":globalThis.MaxxiaPixels["0e6e0ab184963fd7300c5ee6"],"mi18_248_lit":globalThis.MaxxiaPixels["0e6e0ab184963fd7300c5ee6"],"mi18_249":globalThis.MaxxiaPixels["0e6e0ab184963fd7300c5ee6"],"mi18_252":globalThis.MaxxiaPixels["0e6e0ab184963fd7300c5ee6"],"mi18_253":globalThis.MaxxiaPixels["0e6e0ab184963fd7300c5ee6"],"mi18_253_lit":globalThis.MaxxiaPixels["0e6e0ab184963fd7300c5ee6"],"mi18_279":globalThis.MaxxiaPixels["0e6e0ab184963fd7300c5ee6"]};for(const key of Object.keys(MI18WorldPixels))spriteTypes["item:"+key]=[.48,.48];
const MI19WorldPixels={"mi19_217":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_218":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_219":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_220":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_221":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_222":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_223":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_224":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_225":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_226":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_227":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_228":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_229":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_230":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_231":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_232":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_233":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_234":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_235":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_236":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_237":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_238":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_239":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_240":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_241":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_242":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_243":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_244":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_245":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_246":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_246_lit":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_250":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_251":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi19_284":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"]};for(const key of Object.keys(MI19WorldPixels))spriteTypes["item:"+key]=[.48,.48];
const MI20WorldPixels={"mi20_93":globalThis.MaxxiaPixels["72ab78bf5a6641ccde10d33a"],"mi20_94":globalThis.MaxxiaPixels["72ab78bf5a6641ccde10d33a"],"mi20_95":globalThis.MaxxiaPixels["72ab78bf5a6641ccde10d33a"],"mi20_96":globalThis.MaxxiaPixels["72ab78bf5a6641ccde10d33a"],"mi20_97":globalThis.MaxxiaPixels["72ab78bf5a6641ccde10d33a"],"mi20_98":globalThis.MaxxiaPixels["72ab78bf5a6641ccde10d33a"],"mi20_99":globalThis.MaxxiaPixels["72ab78bf5a6641ccde10d33a"],"mi20_100":globalThis.MaxxiaPixels["72ab78bf5a6641ccde10d33a"],"mi20_101":globalThis.MaxxiaPixels["72ab78bf5a6641ccde10d33a"],"mi20_275":globalThis.MaxxiaPixels["72ab78bf5a6641ccde10d33a"],"mi20_285":globalThis.MaxxiaPixels["72ab78bf5a6641ccde10d33a"],"mi20_286":globalThis.MaxxiaPixels["72ab78bf5a6641ccde10d33a"]};for(const [k,sz] of Object.entries({"mi20_93":[2.1,1.2],"mi20_94":[2.2,2.0],"mi20_95":[3.2,1.0],"mi20_96":[5.1,1.7],"mi20_97":[8.2,5.1],"mi20_98":[13,6.4],"mi20_99":[0.48,0.48],"mi20_100":[0.48,0.48],"mi20_101":[0.48,0.48],"mi20_275":[0.48,0.48],"mi20_285":[0.48,0.48],"mi20_286":[0.48,0.48]}))spriteTypes["item:"+k]=sz;
const MI21WorldPixels={"mi21_254":globalThis.MaxxiaPixels["6bfca3eec41e53767ec6acbb"],"mi21_255":globalThis.MaxxiaPixels["6bfca3eec41e53767ec6acbb"],"mi21_256":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi21_257":globalThis.MaxxiaPixels["3ca5d85bacebbbe54b15ef9e"],"mi21_258":globalThis.MaxxiaPixels["6bfca3eec41e53767ec6acbb"],"mi21_259":globalThis.MaxxiaPixels["6bfca3eec41e53767ec6acbb"],"mi21_260":globalThis.MaxxiaPixels["6bfca3eec41e53767ec6acbb"],"mi21_261":globalThis.MaxxiaPixels["6bfca3eec41e53767ec6acbb"],"mi21_262":globalThis.MaxxiaPixels["6bfca3eec41e53767ec6acbb"],"mi21_263":globalThis.MaxxiaPixels["6bfca3eec41e53767ec6acbb"],"mi21_264":globalThis.MaxxiaPixels["6bfca3eec41e53767ec6acbb"],"mi21_265":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi21_266":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi21_267":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi21_268":globalThis.MaxxiaPixels["6bfca3eec41e53767ec6acbb"],"mi21_269":globalThis.MaxxiaPixels["0e6e0ab184963fd7300c5ee6"],"mi21_269_lit":globalThis.MaxxiaPixels["0e6e0ab184963fd7300c5ee6"],"mi21_270":globalThis.MaxxiaPixels["6bfca3eec41e53767ec6acbb"],"mi21_271":globalThis.MaxxiaPixels["de6925b18bd145b66d170fac"],"mi21_272":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi21_273":globalThis.MaxxiaPixels["ea0a44c255077f500749e0f8"],"mi21_280":globalThis.MaxxiaPixels["3ca5d85bacebbbe54b15ef9e"],"mi21_281":globalThis.MaxxiaPixels["3ca5d85bacebbbe54b15ef9e"],"mi21_282":globalThis.MaxxiaPixels["3ca5d85bacebbbe54b15ef9e"],"mi21_283":globalThis.MaxxiaPixels["3ca5d85bacebbbe54b15ef9e"]};for(const [k,sz] of Object.entries({"mi21_254":[0.55,0.55],"mi21_255":[0.55,0.55],"mi21_256":[0.42,0.55],"mi21_257":[1.25,0.42],"mi21_258":[0.55,0.55],"mi21_259":[0.55,0.55],"mi21_260":[0.55,0.55],"mi21_261":[0.55,0.55],"mi21_262":[0.55,0.55],"mi21_263":[0.55,0.55],"mi21_264":[0.55,0.55],"mi21_265":[0.38,0.5],"mi21_266":[0.78,1.45],"mi21_267":[0.65,0.76],"mi21_268":[0.55,0.55],"mi21_269":[0.24,0.55],"mi21_270":[0.55,0.55],"mi21_271":[0.55,0.55],"mi21_272":[1.2,0.93],"mi21_273":[0.72,1.0],"mi21_280":[0.55,1.05],"mi21_281":[1.35,0.42],"mi21_282":[0.65,0.75],"mi21_283":[0.55,0.55],"mi21_269_lit":[0.24,0.55]}))spriteTypes["item:"+k]=sz;
const compiledCount=Object.keys(spriteTypes).length;
for(const tile of MEAtlas.courtTiles)spriteTypes[tile]=tile.startsWith("me45_")?[.46,.38]:tile==='meUnlit'?[.24,.38]:[1,1];
for(const k of PP.flora)spriteTypes[k]=[1,1];
for(let i=0;i<16;i++)for(let f=0;f<3;f++)spriteTypes['villager'+i+'_'+f]=[1.7,1.7];
const spriteIds=Object.keys(spriteTypes);
// Runtime-only dimensions must not shift the baked atlas indices.
Object.assign(spriteTypes,{folio1:[.132,.24],folio2:[.132,.22],folio3:[.132,.23]});
for(const d of Object.values(MaxxiaWorkshop.Lamps.designs))spriteTypes[d.id]=[d.w,d.h];
const meTileIndex=new Map(spriteIds.map((id,i)=>[id,i]));
const atlasColumns=16,atlasRows=Math.ceil(spriteIds.length/atlasColumns);
const spriteObjects={frontExit:'door',
 rat:'crawler',clerk:'clerk',trader:'trader',porter:'porter',innkeeper:'innkeeper',
 chest:'chest',cargo:'cargo',bed:'bed',ledger:'book',key:'key',pile:'pile',
 citysign:'sign',quaysign:'sign',down:'sign',up:'sign',bypass:'sign',milestone:'sign',sign:'sign',intake:'intake'
};
function makeAtlas(){
 const compiled=globalThis.MaxxiaCompiled?.staticAtlas;
 if(!compiled||compiled.width!==64*atlasColumns||compiled.height!==64*Math.ceil(compiledCount/16)||compiled.ids.length!==compiledCount||compiled.ids.some((id,i)=>id!==spriteIds[i]))throw Error('Compiled world sprite atlas layout mismatch; rebuild assets.');
 const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,PP.paint(MEAtlas.extend(compiled.image,compiledCount,compiled.width,atlasRows*64),meTileIndex));
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 return texture;
}
const sceneDecor={
 vault:[['lantern',11.45,7.8,4.35],['lantern',21.65,7.8,4.35],['lantern',6.1,11.42,2.52],['lantern',25.9,11.42,2.52],['lantern',4.34,16.32,.96],['lantern',22.4,19.3,1.1],['lantern',31.47,6.42,4.81],['barrel',10.33,4.74,3.6],['barrel',11.15,4.65,3.6],['barrel',2.32,17.55,0],['barrel',3,17.92,0],['table',13.6,3.9,3.6],['lantern',20.6,23.1,1.18],['lantern',30.5,24.8,1.17],['lantern',30.35,16.2,1.23],['lantern',3.15,17.34,.97]],

 upper:[['lantern',6.05,2.4,1.12],['lantern',8.88,4.85,1.13],['lantern',12.8,7.65,1.1],['barrel',2.1,2.1],['barrel',12.85,6.18]],
 lower:[['lantern',3.2,1.2,1.12],['lantern',8.3,6.55,1.16],['barrel',11.4,6.85],['barrel',10.8,6.85]],
 stairs:[['lantern',1.25,2.75,1.1],['lantern',3.73,5.9,1.1],['lantern',1.26,8.5,1.1]],
 coast:Array.from({length:48},(_,i)=>['reed',1.7+((i*23)%57)*.5,(i%2?2.1:8.3)+(i%3)*.16]),
 town:[['lantern',4.85,4.18,1.23],['lantern',10.1,4.17,1.25],['lantern',16.08,4.18,1.25],['barrel',20.1,7],['barrel',20.6,7.05],['barrel',22.1,7.4]],
 inn:[['lantern',5.46,1.25,1.2],['table',2.7,1.65],['barrel',1.4,1.4]],
 shop:[['lantern',4.1,1.17,1.2],['barrel',6.4,2.4],['barrel',6.4,3]],
 office:[['lantern',5.4,1.25,1.2],['barrel',2.4,1.4]]
};
function villageCulled(o){const [x,y,z]=o.position;if(!PP.village.inside(x,z))return false;const dx=x-s.x,dz=z-s.y;return dx*dx+dz*dz>24*24||dx*Math.cos(s.a)+dz*Math.sin(s.a)<-4}
function spriteMesh(emit=null,includeFurniture=true){
 const result=[], right=[-Math.sin(s.a),Math.cos(s.a)];
 const ms=performance.now();
 function add(id,x,z,y,pose=null,face=null,dye=pose?.id?decorHues.get(pose.id):null,skin=pose?.id?decorTextures.get(pose.id):0,weather=null){
  // HU01 replaces only explicitly marked living human actors.
  // Position stays the authoritative old world position; fallback is the exact old sprite path.
  if(pose?.human&&globalThis.MaxxiaHumanoids?.offer({...pose.human,position:pose.position}))return;
  const eq=globalThis.MaxxiaEquipment;
  if(eq&&pose?.kind==='plant'){
   const n=MI10ByNode[pose.source],size=n&&MaxxiaPlants.plantSize(n);
   if(size&&eq.offerGarden(pose.template,pose.stage,pose.position,size[0],size[1],-(pose.rotation?.[0]??0)*Math.PI/180,pose.id))return;
  }
  if(eq&&pose?.kind==='item'&&pose.source&&s.inventoryState.instances[pose.source]){
   const item=s.inventoryState.instances[pose.source];if(globalThis.MaxxiaCapsules?.cameraHides(pose.source))return;if(eq.offerWorld({...item,visualFilled:pose.contentsKg>0},pose.position,pose.rotation?MaxxiaSpace.basis(pose.rotation):null,pose.id,grip?.id===pose.id))return;
   // Known native meshes have their own high/compact geometry budgets.
   // If even the bounded compact budget is saturated, cull rather than
   // turn a real object into a misleading legacy placeholder.
   if(eq.hasModel(item.templateId))return;
   if(!meTileIndex.has(id)){if(!meTileIndex.has('item:scrap'))return;id='item:scrap';pose={...pose,sprite:id,mode:'billboard',rotation:null}}
  }
  const mode=pose?MaxxiaSpace.spriteMode(pose):'billboard';
  const wear=pose&&damage?.rows.has(pose.id)?MaxxiaDamage.profile(pose):null;
  const fluid=pose?.kind&&motionOf(pose)?.fluid;
  if(pose?.kind==='prop'||pose?.scenerySource){
   const look=decorWeather.get(pose.id),fire=fireWorld?.rows.get(pose.id);
   if(look||wear||fire||fluid?.fraction>.1)weather=MaxxiaWeatherArt.pack(pose.id,look,wear?1-damage.left(pose,wear)/wear.max:0,fire,fluid?.fraction>.1);
  }
  const shade=(wear?.max ? .55+.45*damage.left(pose,wear)/wear.max : 1)*(fluid?.fraction>=.99?.62:1);
  const lamp=pose&&MaxxiaWorkshop.Lamps.designs[pose.sceneryType||pose.template];
  if(lamp){
   id=MaxxiaWorkshop.Lamps.frame(lamp,ms,pose.unlit||!!fluid||!!pose.sceneryType);
   if(lamp.mode==='cross'){
    for(const part of MaxxiaSpace.spriteFaces({...pose,mode:'cross',sprite:id},ms))add(id,x,z,y,null,part,dye,skin,weather);
    return;
   }
  }else if(mode==='directional')id='meChest'+MaxxiaSpace.facingFrame(pose.position,[s.x,0,s.y],pose.rotation?.[0]||0);
  else if(pose?.unlit||pose?.sceneryType==='lantern'||(fluid&&pose.template==='lantern'))id='meUnlit';
  else if(mode==='animated')id='meFlame'+MaxxiaSpace.flameFrame(ms);
  else if(mode!=='billboard'){
   for(const part of MaxxiaSpace.spriteFaces(pose,ms,(x-s.x)**2+(z-s.y)**2>144))add(part.id,x,z,y,null,shade===1?part:{...part,tint:(part.tint??1)*shade},dye,skin,weather);
   return;
  }
  const i=meTileIndex.get(id);if(!Number.isInteger(i)||!pose?.size&&!spriteTypes[id])return;const [w,h]=pose?.size||spriteTypes[id];
  const floor=face?0:pose?pose.position[1]:(s.loc==='vault'?0:s.loc==='island'?Math.round(elevation(s.loc,x,z)):0)+y+(s.loc==='vault'&&y===3.6?.4:0);
  const u=(i%atlasColumns*64+.5)/(atlasColumns*64),v=(i%atlasColumns*64+63.5)/(atlasColumns*64),t=(Math.floor(i/atlasColumns)*64+.5)/(atlasRows*64),b=(Math.floor(i/atlasColumns)*64+63.5)/(atlasRows*64);
  const tint=face?.tint??(id==='crawler'&&ms<creatureFlash?1.45:shade);
  let [red,green,blue]=dye?MaxxiaHues.encode(id,dye,tint):[tint,tint,tint];
  if(skin){
   if(red>=0){red=-1;green=(MaxxiaHues.binding(id)[2]||0)*2048}
   blue=skin*4+tint;
   if(drawing?.materialTiles&&!drawing.materialTiles.has(skin)){
    const n=skin-1;
    gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,drawing.materialAtlas);
    gl.texSubImage2D(gl.TEXTURE_2D,0,(n%32)*32,(n>>5)*32,32,32,gl.RGBA,gl.UNSIGNED_BYTE,MaxxiaMaterialArt.tile(skin));
    gl.activeTexture(gl.TEXTURE0);drawing.materialTiles.add(skin);
   }
  }
  if(weather){
   if(red>=0){red=-1;green=(MaxxiaHues.binding(id)[2]||0)*2048}
   red-=weather[0];green+=weather[1];
  }
  if(face){
   const corners=face.points;
   for(const n of [0,1,2,0,2,3]){
    const uv=face.uv?.[n];
    result.push(...corners[n],red,green,blue,uv?u+(v-u)*uv[0]:n===0||n===3?u:v,uv?t+(b-t)*uv[1]:n<2?t:b);
   }
   return;
  }
  if(emit){emit(x,floor,z,w,h,u,v,t,b,red,green,blue);return;}
  const left=[x-right[0]*w*.5,z-right[1]*w*.5],r=[x+right[0]*w*.5,z+right[1]*w*.5];
  const corners=[[left[0],floor+h,left[1],u,t],[r[0],floor+h,r[1],v,t],[r[0],floor,r[1],v,b],[left[0],floor,left[1],u,b]];
  for(const n of [0,1,2,0,2,3]){const [px,py,pz,tu,tv]=corners[n];result.push(px,py,pz,red,green,blue,tu,tv)}
 }
 if(s.loc==='island'&&!utFlat()){PP.vegetation(s,add);Borough.draw(add);iw11Draw(add);Academy.draw(add);NexusMarket.draw(add);Depths.draw(add);drawCracks(add);drawRipples(ms,add)}
 if(s.loc==='island'&&fireWorld)drawFire(ms,(id,x,y,z,w,h)=>add(id,x,z,y,{id,position:[x,y,z],size:[w,h],mode:'billboard'}));
 if(s.loc==='island'&&meScene)for(const obj of meDrawCandidates().filter(o=>Math.hypot(o.position[0]-s.x,o.position[2]-s.y)<64).sort((a,b)=>{const score=o=>o.id===grip?.id?-1:(o.position[0]-s.x)**2+(o.position[2]-s.y)**2;return score(a)-score(b)})){
  if(villageCulled(obj)||!obj.sprite||MaxxiaWorkshop.Textiles.designs[obj.template])continue;
  const [x,y,z]=obj.position;
  const f=motionOf(obj)?.fluid;
  if(f&&f.ratio>1&&f.fraction<1&&Math.hypot(x-s.x,z-s.y)<14){
   const r=.36+.025*Math.sin(ms*.003+x),h=f.surface+.016;
   add('meRipple',x,z,h,null,{points:[[x-r,h,z+r],[x+r,h,z+r],[x+r,h,z-r],[x-r,h,z-r]],tint:.85});
  }
  if(Math.hypot(x-s.x,z-s.y)<64)add(obj.sprite,x,z,y,spriteTypes[obj.sprite]?obj:{...obj,sprite:'pile'});
 }
 for(const o of worldThings(s.loc,Infinity,'sprites')){
  const [id,x,z,destinationLabel,destination,,top,height]=o;
  if(destination||id.startsWith('furniture:')||id.startsWith('beast:')||['rat','reagent:041','reagent:043','reagent:047','reagent:048','reagent:035','reagent:036','reagent:037','reagent:042','reagent:044','reagent:046','reagent:051','reagent:052','reagent:061','reagent:050','reagent:033','reagent:034','reagent:053'].includes(id))continue;
  if(!present(id)||(id==='door'&&s.flags.open))continue;
  if(s.loc==='vault'&&(id==='intake'||id==='door')||s.loc==='island'&&id.startsWith('house:'))continue;
  if(id.startsWith('pile:')){if(s.loc==='island')continue;const p=getPile(id),item=p&&s.inventoryState.instances[invIds(id).at(-1)];if(item&&globalThis.MaxxiaEquipment?.hasModel(item.templateId)){globalThis.MaxxiaEquipment.offerWorld(item,[x,height,z],p.pose?MaxxiaSpace.basis(p.pose):null,id);continue}if(top)add('item:'+top,x,z,s.loc==='vault'?height:height-elevation(s.loc,x,z));continue}
  if(id.startsWith('vehicle:')){const a=mi20Data(s.inventoryState).assets[id.slice(8)],item=s.inventoryState.instances[a?.uid],d=mi20Def(CAT,item);if(d&&d.kind!=='boat'){if(globalThis.MaxxiaEquipment?.offerWorld(item,[x,s.loc==='island'?Math.round(elevation(s.loc,x,z)):0,z],null,id))continue;add('item:'+top,x,z,0)}continue;}if(id.startsWith('legend:')||id.startsWith('religion:')){const templateId=CAT.aliases[top];if(templateId&&globalThis.MaxxiaEquipment?.offerWorld({templateId},[x,s.loc==='vault'?height:s.loc==='island'?Math.round(elevation(s.loc,x,z)):0,z],null,id))continue;add('item:'+top,x,z,s.loc==='vault'?height:0);continue}if(id.startsWith('plant:')||id.startsWith('reagent:')){add('item:'+top,x,z,0);continue}
  if(id.startsWith('market22:')){const h=s.loc==='island'?Math.round(elevation(s.loc,x,z)):0;
   add('trader',x,z,0,{position:[x,h,z],size:spriteTypes.trader,mode:'billboard',human:{id:s.loc+':'+id,height:1.72}});continue}if(id.startsWith('loot22:')){add('chest',x,z,0);continue}const oid=id;
  const sprite=spriteObjects[oid]??'door',offset=s.loc==='vault'?(vault.heights[oid]??0):oid==='ledger'?.52:0;
  if(['clerk','trader','porter','innkeeper'].includes(sprite)){
   const floor=(s.loc==='island'?Math.round(elevation(s.loc,x,z)):0)+offset+(s.loc==='vault'&&offset===3.6?.4:0);
   add(sprite,x,z,offset,{position:[x,floor,z],size:spriteTypes[sprite],mode:'billboard',human:{id:s.loc+':'+oid,height:1.72}});
  }else add(sprite,x,z,offset);
 }
 if(s.loc==='island'&&!iwOutside(s.x,s.y)){
  const now=performance.now();
  for(const [id,x,z,skin] of islandResidents(s.x,s.y,now)){
   if(Math.hypot(x-s.x,z-s.y)>140)continue;
   const sprite=['clerk','trader','porter','innkeeper'][skin],floor=Math.round(elevation(s.loc,x,z));
   const bob=Math.abs(Math.sin(now*.008+x))*.035;
   if(!globalThis.MaxxiaHumanoids?.offer({id:'island:'+id,position:[x,floor,z],height:1.72,walking:true}))
    add(sprite,x,z,bob);
  }
 }
 if(['inn','shop','office'].includes(s.loc))add('table',4.27,3.15,0);
 if(s.loc==='office')add('table',6.32,1.6,0);
 for(const [kind,x,z] of utFlat()?[]:maps[s.loc].furniture||[])add(kind,x,z,kind==='lantern'?1:0);
 // MC13 renders magic and MC12 renders arrows in the projected effects layer.
 const decoration=utFlat()?[]:sceneDecor[s.loc]||[];
 for(const [id,x,z,h=0] of decoration)add(id,x,z,h);
 if(includeFurniture)mi19SpriteMesh(result);return new Float32Array(result)
}

function islandTiles(x,z){
 const tiles=[];
 for(let zz=Math.floor((z-4200)/2048)*2048;zz<z+4200;zz+=2048)for(let xx=Math.floor((x-4200)/2048)*2048;xx<x+4200;xx+=2048)pick(xx,zz,2048);
 function pick(a,b,size){
  const r=Math.hypot(Math.max(0,a-x,x-a-size),Math.max(0,b-z,z-b-size));
  if(r>4200)return;
  if(size>64&&r<size*2.05){
   const h=size/2;pick(a,b,h);pick(a+h,b,h);pick(a,b+h,h);pick(a+h,b+h,h);return;
  }
  tiles.push({x:a,z:b,size,detail:size===64?32:8,build:size<=256&&r<650,key:'land:'+a+':'+b+':'+size+':'+(size<=256&&r<650?1:0),r});
 }
 return tiles.sort((a,b)=>a.r-b.r);
}
let landscape=[],landscapeX=Infinity,landscapeZ=Infinity,landscapeOwner=null;
function paintIsland(drawing){
 const {cache,attrs}=drawing;
 if(landscapeOwner!==drawing||Math.hypot(landscapeX-s.x,landscapeZ-s.y)>36){
  landscape=islandTiles(s.x,s.y);landscapeX=s.x;landscapeZ=s.y;landscapeOwner=drawing;
  const active=new Set(landscape.map(t=>t.key));
  for(const [key,entry] of cache)if(key.startsWith('land:')&&!active.has(key)){gl.deleteBuffer(entry[0]);cache.delete(key)}
 }
 let created=0;
 for(const tile of landscape){
  const cx=tile.x+tile.size*.5-s.x,cz=tile.z+tile.size*.5-s.y;
  const forward=cx*Math.cos(s.a)+cz*Math.sin(s.a),side=-cx*Math.sin(s.a)+cz*Math.cos(s.a),reach=tile.size*.71;
  if(forward < -reach||Math.abs(side)>Math.max(0,forward)*1.85+reach*2.2)continue;
  let entry=cache.get(tile.key);
  if(!entry){
   if(created>8&&tile.r>90)continue;
   const mesh=meshRoom('island',tile),buffer=gl.createBuffer();
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
   entry=[buffer,mesh.length/8];cache.set(tile.key,entry);created++;
  }else gl.bindBuffer(gl.ARRAY_BUFFER,entry[0]);
  attrs.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,i===2?2:3,gl.FLOAT,false,32,[0,12,24][i])});
  gl.drawArrays(gl.TRIANGLES,0,entry[1]);
 }
}
// MD16. Reuse one nearest-filtered page. Flush before recycling its slots.
const clothPages=new WeakMap();
function drawTextiles16(g,d){
 if(s.loc!=='island'||!meScene)return;
 const T=MaxxiaWorkshop.Textiles,A=g.TEXTURE_2D;
 let page=clothPages.get(d),verts=[],slots=new Map();
 function flush(){
  if(verts.length)drawRpgLegacy(g,d,new Float32Array(verts),page.texture);
  slots.clear();verts=[];
 }
 for(const o of meDrawCandidates()){
  const t=T.designs[o.template];
  if(!t||villageCulled(o))continue;
  if(!page){
   page={texture:g.createTexture(),keys:[]};clothPages.set(d,page);
   g.activeTexture(g.TEXTURE0);g.bindTexture(A,page.texture);
   g.texImage2D(A,0,g.RGBA,1024,1024,0,g.RGBA,g.UNSIGNED_BYTE,null);
   for(const n of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(A,n,g.NEAREST);
   for(const n of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(A,n,g.CLAMP_TO_EDGE);
  }
  const recipe=dressing.weaves.get(o.seq)??T.defaults(t);
  const v=t.wallArt&&t.n===30?{...recipe,minutes:Math.round(s.hours*60)%720}:recipe,h=decorHues.get(o.id),w=decorWeather.get(o.id),skin=decorTextures.get(o.id);
  const key=JSON.stringify([t.id,t.scribe?[v.finish,v.band,v.open]:v,h,w,skin]);
  if(slots.size===64&&!slots.has(key))flush();
  const i=slots.get(key)??slots.size,x=i%8*128,y=(i>>3)*128;
  slots.set(key,i);
  if(page.keys[i]!==key){
   g.activeTexture(g.TEXTURE0);g.bindTexture(A,page.texture);
   g.texSubImage2D(A,0,x,y,128,128,g.RGBA,g.UNSIGNED_BYTE,T.pixels(t,v,h,MaxxiaHues.catalogue,w,skin?MaxxiaMaterialArt.tile(skin):null,skin));
   page.keys[i]=key;
  }
  const pose=t.tableware?{...o,rotation:[-90-s.a*180/Math.PI,0,0]}:o;
  for(const f of MaxxiaSpace.spriteFaces(pose))for(const k of [0,1,2,0,2,3])
   verts.push(...f.points[k],1,1,1,(x+(k===0||k===3?.5:127.5))/1024,(y+(k<2?.5:127.5))/1024);
 }
 flush();
}
