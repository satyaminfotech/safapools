import projects from './review-projects.json' with {type:'json'};
const identities=[
 ['Palm Lane Villa','Maya Patel · Owner','lap','I sent a close-up of the pale band on the tiles. Having the same view in the visit notes made the waterline work easy to check.'],
 ['West Court Residence','Fahad Ali · Property manager','select-clean','Our shaded corner collects leaves faster than the rest of the pool. The recurring brief now gives that corner its own check.'],
 ['Amber Gate Villa','Meera Shah · Owner','waterline','The pool had stood unused. The reopening notes separated what had been cleaned that day from the items we still needed to discuss.'],
 ['Juniper Mews','Omar Malik · Site representative','select-shell','The access sketch settled our first question. We could see where the shell would turn after the side gate.'],
 ['Limestone House','Sara Amin · Owner','plunge','Comparing shell dimensions against the terrace helped us choose a smaller pool and keep the outdoor dining space.'],
 ['Acacia Yard','Hassan Mir · Owner','select-custom','Moving the steps to the house end gave us a longer swim lane. That small change made the custom layout work for our family.'],
 ['Courtyard Eleven','Priya Rao · Design coordinator','hero','We took the deck samples into the courtyard. The finish we liked indoors looked quite different beside the water in daylight.'],
 ['Olive Terrace Villa','Nora Faris · Owner','select-garden','We wanted somewhere to sit after lunch. Seeing the afternoon shade on the plan helped us choose the pergola position.'],
 ['East Walk Gardens','Adam Aziz · Residents’ representative','landscape','Guests used to cut through the flower bed. The revised path follows the route people naturally take from the terrace.'],
 ['Willow Court','Lina Noor · Facilities coordinator','select-drip','One strip of planting stayed dry. The visit note identified the damaged lateral and showed where the connection was repaired.'],
 ['Cedar Walk Residence','Ravi Nair · Garden supervisor','irrigation-work','The review compared the exposed bed with the shaded one before proposing changes. It gave us a clearer picture of the uneven coverage.'],
 ['Dune Terrace Compound','Salma Amin · Compound manager','waterline','Our shared gate has limited access hours. Agreeing a visit slot and recording observations in one place helped the caretaker coordinate pool maintenance.']
];
export const reviewRecords={projects,reviews:identities.map(([firm,representative,img,message])=>({firm,representative,image:'/media/'+img+'.webp',message}))};
