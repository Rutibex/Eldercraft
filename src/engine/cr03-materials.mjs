const rows=[
 ['wool','Raw fleece',300,5,'fiber','d1c6a7'],
 ['wool-cloth','Wool cloth',300,8,'cloth','ab9d83'],
 ['silk-cloth','Silk cloth',140,16,'cloth','c6b5d9'],
 ['rough-gem','Uncut gem matrix',250,9,'gem','8ca4b0'],
 ['ink','Scribe ink',100,4,'wax','34345c'],
 ['binding','Bookbinding blank',200,5,'cloth','a68357'],
 ['focusing-crystal','Focusing crystal',120,24,'gem','b4b0e9']
];
export const CR03_MATERIALS=Object.freeze(rows.map(([key,name,weight,value,model,color])=>Object.freeze({id:'MX-CR03-'+key,key,name,weight,value,model,color})));
export const CR03_BY_ID=Object.freeze(Object.fromEntries(CR03_MATERIALS.map(x=>[x.id,x])));
export const CR03_WOOL_BEASTS=Object.freeze(new Set(['MX-B019','MX-B025']));
