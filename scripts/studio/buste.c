/* Studio de lumière : sculpte un buste original (champ de distance) et l'éclaire.
 * Compiler : gcc -O3 -march=native -ffast-math -fopenmp buste.c -o buste -lm
 * Usage    : ./buste <sortie.ppm> <azimut> <hauteur> <douce 0|1> <reflecteur 0|1> [rotation buste] [largeur]
 *            ./buste planches <dossier>   -> les 16 planches de l'application (13 azimuts x 4 hauteurs)
 * Puis     : convertir chaque .ppm en .webp (qualité 80) dans assets/studio/.
 * Code et modèle originaux, aucune ressource extérieure */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
typedef struct{float x,y,z;}V;
static inline V v(float x,float y,float z){V a={x,y,z};return a;}
static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mul(V a,float k){return v(a.x*k,a.y*k,a.z*k);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline float len(V a){return sqrtf(dot(a,a));}
static inline V nrm(V a){return mul(a,1/len(a));}
static inline V cross(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float smin(float a,float b,float k){float h=fmaxf(k-fabsf(a-b),0)/k;return fminf(a,b)-h*h*k*.25f;}
static inline float smax(float a,float b,float k){return -smin(-a,-b,k);}
static inline float ell(V p,V c,V r){p=sub(p,c);float k0=len(v(p.x/r.x,p.y/r.y,p.z/r.z)),k1=len(v(p.x/(r.x*r.x),p.y/(r.y*r.y),p.z/(r.z*r.z)));return k1<1e-6f?-fminf(r.x,fminf(r.y,r.z)):k0*(k0-1)/k1;}
static inline float sph(V p,V c,float r){return len(sub(p,c))-r;}
static inline float cap(V p,V a,V b,float ra,float rb){V d=sub(b,a),q=sub(p,a);float h=cl(dot(q,d)/dot(d,d),0,1);return len(sub(q,mul(d,h)))-(ra+(rb-ra)*h);}

static const V EYE={.232f,.035f,.545f};static const float ER=.118f;
static float eyeball(V p){p.x=fabsf(p.x);return sph(p,EYE,ER);}
static float skin(V p){
  p.x=sqrtf(p.x*p.x+.0009f); /* valeur absolue lissée : pas de couture au milieu */
  float d=ell(p,v(0,.31f,-.08f),v(.655f,.655f,.74f));                       /* crâne */
  d=smin(d,ell(p,v(0,.22f,.22f),v(.52f,.50f,.50f)),.22f);                 /* front */
  d=smin(d,ell(p,v(0,-.28f,.20f),v(.50f,.62f,.47f)),.24f);                /* face */
  d=smin(d,cap(p,v(.47f,-.32f,-.02f),v(.13f,-.79f,.46f),.10f,.12f),.26f); /* mâchoire */
  d=smin(d,ell(p,v(0,-.80f,.52f),v(.16f,.12f,.12f)),.16f);                /* menton */
  d=smin(d,ell(p,v(.35f,-.16f,.45f),v(.17f,.14f,.15f)),.26f);             /* pommette */
  d=smin(d,ell(p,v(.33f,-.38f,.36f),v(.15f,.20f,.15f)),.28f);             /* joue pleine */
  d=smin(d,cap(p,v(.09f,.205f,.635f),v(.38f,.195f,.49f),.050f,.05f),.14f); /* arcade */
  d=smax(d,-ell(p,v(.235f,.03f,.76f),v(.165f,.105f,.17f)),.13f);          /* orbite */
  d=smax(d,-ell(p,v(.50f,-.48f,.66f),v(.10f,.16f,.11f)),.24f);            /* creux de joue */
  /* nez */
  float n=cap(p,v(0,.14f,.655f),v(0,-.17f,.775f),.046f,.060f);
  n=smin(n,ell(p,v(0,-.200f,.792f),v(.074f,.064f,.074f)),.07f);
  n=smin(n,ell(p,v(.080f,-.215f,.725f),v(.046f,.046f,.062f)),.055f);
  d=smin(d,n,.085f);
  d=smax(d,-ell(p,v(.040f,-.264f,.752f),v(.020f,.024f,.030f)),.025f);     /* narines */
  /* bouche */
  float mb=ell(p,v(0,-.47f,.50f),v(.25f,.20f,.205f));d=smin(d,mb,.22f);
  d=smax(d,-cap(p,v(0,-.31f,.745f),v(0,-.39f,.752f),.012f,.018f),.05f);  /* philtrum */
  float zc=.730f-1.1f*p.x*p.x;
  float up=ell(p,v(.044f,-.450f,zc-.034f),v(.138f,.036f,.052f));
  float lo=ell(p,v(0,-.532f,zc-.032f),v(.142f,.047f,.058f));
  d=smin(d,up,.035f);d=smin(d,lo,.04f);
  float yl=-.488f+.005f*cosf(p.x*30)+.45f*p.x*p.x;
  float line=len(v(0,p.y-yl,p.z-(zc+.022f)));line=smax(line,p.x-.180f,.04f)-.003f;d=smax(d,-line,.020f);
  d=smax(d,-ell(p,v(0,-.635f,.735f),v(.12f,.024f,.04f)),.08f);            /* sous la lèvre */
  /* paupières */
  V q=sub(p,EYE);float lid=len(q)-(ER+.020f);
  float open=ell(p,v(EYE.x-.002f,EYE.y-.012f+.10f*(p.x-EYE.x),EYE.z+.12f),v(.098f,.031f,.12f));
  lid=smax(lid,-open,.010f);d=smin(d,lid,.035f);
  d=smax(d,-(len(v(0,q.y-.064f+1.8f*q.x*q.x,len(q)-(ER+.022f)))-.004f+(q.z<0?1:0)),.02f); /* pli */
  /* sourcil sculpté */
  d=smin(d,cap(p,v(.11f,.190f,.680f),v(.24f,.222f,.635f),.012f,.014f),.05f);
  d=smin(d,cap(p,v(.24f,.222f,.635f),v(.37f,.180f,.535f),.014f,.006f),.05f);
  /* oreille */
  V e=sub(p,v(.665f,-.03f,-.06f));float a=.32f;V er=v(e.x*cosf(a)+e.z*sinf(a),e.y,-e.x*sinf(a)+e.z*cosf(a));
  float o=ell(er,v(0,0,0),v(.045f,.205f,.125f));o=smax(o,-ell(er,v(.05f,.03f,.015f),v(.045f,.135f,.075f)),.03f);
  o=smin(o,ell(er,v(.012f,-.03f,.075f),v(.028f,.045f,.03f)),.03f);d=smin(d,o,.06f);
  /* cou, trapèzes, épaules */
  float c=cap(p,v(0,-.62f,-.12f),v(0,-1.45f,-.26f),.33f,.36f);
  c=smin(c,cap(p,v(.36f,-.45f,-.12f),v(.07f,-1.42f,.13f),.06f,.06f),.12f);
  float s=cap(p,v(0,-1.72f,-.30f),v(1.02f,-1.80f,-.34f),.36f,.27f);
  s=smin(s,cap(p,v(.10f,-1.15f,-.38f),v(.85f,-1.58f,-.36f),.17f,.16f),.28f);
  s=smin(s,cap(p,v(.10f,-1.50f,.10f),v(.88f,-1.47f,-.12f),.030f,.02f),.22f); /* clavicule */
  s=smin(s,ell(p,v(0,-2.15f,-.18f),v(1.05f,.68f,.48f)),.3f);
  c=smin(c,s,.22f);d=smin(d,c,.13f);
  return d;}
/* teinte peinte : 0 peau, vers 1 = lèvres / sourcils */
static float el2(float x,float y,float a,float b){float k=sqrtf(x*x/(a*a)+y*y/(b*b));return (k-1)*fminf(a,b);}
static float levres(V p){if(p.z<.4f)return 0;float x=sqrtf(p.x*p.x+.0004f);float a=el2(x-.042f,p.y+.452f-.10f*(x-.04f),.118f,.034f),b=el2(x,p.y+.532f,.138f,.044f);return cl(.5f-fminf(a,b)/.014f,0,1);}
static float seg2(float x,float y,float ax,float ay,float bx,float by){float h=cl(((x-ax)*(bx-ax)+(y-ay)*(by-ay))/((bx-ax)*(bx-ax)+(by-ay)*(by-ay)),0,1);return hypotf(x-ax-h*(bx-ax),y-ay-h*(by-ay))-(.030f-.006f*h);}
static float sourcils(V p){if(p.z<.2f)return 0;float x=fabsf(p.x);float a=seg2(x,p.y,.115f,.190f,.25f,.232f),b=seg2(x,p.y,.25f,.232f,.385f,.182f)+.004f;return cl(.45f-fminf(a,b)/.024f,0,1);}
/* cheveux courts : une coque autour du crâne, coupée par la ligne d'implantation */
static float cheveux(V p){float x=fabsf(p.x);float d=ell(p,v(0,.335f,-.105f),v(.695f,.700f,.785f));
  float l=(.40f+.98f*(p.z-.36f)-.10f*cosf(x*5)+.05f)-p.y;l*=.71f;l+=.005f*sinf(x*31+1)+.004f*sinf(x*83);
  float m=atan2f(x+.05f,p.z+.30f);d+=.0085f*sinf(m*30+2.2f*sinf(p.y*6+m*2))*cl((.98f-p.y)*4,0,1)*cl(hypotf(x+.05f,p.z+.30f)*4,0,1); /* mèches */
  return smax(d,l,.06f);}
static float map(V p){return fminf(smin(skin(p),cheveux(p),.02f),eyeball(p));}

/* grille de distance */
#define NX 300
#define NY 330
#define NZ 250
static float *G;static const V LO={-1.5f,-2.2f,-1.2f};static const float CS=.0102f;
static void grille(void){G=malloc(sizeof(float)*NX*NY*NZ);
  #pragma omp parallel for schedule(dynamic,4)
  for(int k=0;k<NZ;k++)for(int j=0;j<NY;j++)for(int i=0;i<NX;i++)G[(k*NY+j)*NX+i]=map(v(LO.x+i*CS,LO.y+j*CS,LO.z+k*CS));}
static inline float g(V p){float x=(p.x-LO.x)/CS,y=(p.y-LO.y)/CS,z=(p.z-LO.z)/CS;
  if(x<0||y<0||z<0||x>=NX-1||y>=NY-1||z>=NZ-1)return .06f;
  int i=x,j=y,k=z;x-=i;y-=j;z-=k;const float*a=G+(k*NY+j)*NX+i,*b=a+NX*NY;
  #define L(u,w,t) ((u)+((w)-(u))*(t))
  return L(L(L(a[0],a[1],x),L(a[NX],a[NX+1],x),y),L(L(b[0],b[1],x),L(b[NX],b[NX+1],x),y),z);}
static V normal(V p){const float e=.0035f;return nrm(v(map(v(p.x+e,p.y,p.z))-map(v(p.x-e,p.y,p.z)),map(v(p.x,p.y+e,p.z))-map(v(p.x,p.y-e,p.z)),map(v(p.x,p.y,p.z+e))-map(v(p.x,p.y,p.z-e))));}
static float ombre(V p,V n,V dir){V o=add(p,mul(n,.016f));float t=.012f;
  for(int i=0;i<70&&t<3.6f;i++){V q=add(o,mul(dir,t));float d=g(q);if(d<.0012f)return 0;t+=cl(d,.010f,.2f);if(q.y>1.3f||q.z>1.5f||q.z<-1.3f)break;}return 1;}
static V tourne(V p,float a){float c=cosf(a),s=sinf(a);return v(p.x*c-p.z*s,p.y,p.x*s+p.z*c);}

typedef struct{V p,n,vd;float ao,lv,so;int m;}H; /* m: 0 fond, 1 peau, 2 blanc de l'oeil, 3 iris, 4 pupille, 5 cheveux */
#define AA 2
static int W=400,HT=500;static H*B;
static unsigned rs(unsigned*s){*s^=*s<<13;*s^=*s>>17;*s^=*s<<5;return *s;}
static float rf(unsigned*s){return (rs(s)>>8)/16777216.f;}
static void vue(float rot){int w=W*AA,h=HT*AA;free(B);B=calloc((size_t)w*h,sizeof(H));
  V cam=v(0,-.06f,7.2f),ci=v(0,-.31f,0);V f=nrm(sub(ci,cam)),r=nrm(cross(f,v(0,1,0))),u=cross(r,f);float fov=.206f;
  #pragma omp parallel for schedule(dynamic,8)
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){H*o=&B[y*w+x];
    float px=(2*(x+.5f)/w-1)*fov*W/HT,py=(1-2*(y+.5f)/h)*fov;V d=nrm(add(f,add(mul(r,px),mul(u,py))));
    V ro=tourne(cam,rot),rd=tourne(d,rot);float t=5.4f;o->vd=rd;
    for(int i=0;i<160&&t<9.f;i++){V p=add(ro,mul(rd,t));float q=map(p);if(q<.0007f){o->m=1;o->p=p;break;}t+=q*.8f;}
    if(!o->m)continue;o->n=normal(o->p);
    o->lv=levres(o->p);o->so=sourcils(o->p);V q=o->p;q.x=fabsf(q.x);if(cheveux(o->p)<skin(o->p)+.004f)o->m=5;else if(eyeball(o->p)<skin(o->p)){V e=mul(sub(q,EYE),1/ER);e.x+=.03f;float rr=sqrtf(e.x*e.x+(e.y+.05f)*(e.y+.05f));o->m=rr<.21f?4:rr<.50f?3:2;}
    unsigned s=(y*w+x)*2654435761u+7;rs(&s);float a=0;
    for(int i=0;i<24;i++){float z=2*rf(&s)-1,ph=6.2832f*rf(&s),q2=sqrtf(1-z*z);V k=add(o->n,v(q2*cosf(ph),q2*sinf(ph),z));a+=ombre(o->p,o->n,nrm(k));}o->ao=a/24;}}
static float srgb(float x){return powf(cl(x,0,1),1/2.2f);}
static float courbe(float x){return x<.7f?x:.7f+.3f*(1-expf(-(x-.7f)/.3f));}
/* az : 0 = côté appareil, 90 = côté, 180 = derrière. h : hauteur en degrés. */
static void rendu(float az,float hd,int doux,int refl,float rot,unsigned char*out,int stride){
  float A=az*.0174533f,E=hd*.0174533f;V Lc=v(sinf(A)*cosf(E),sinf(E),cosf(A)*cosf(E));V t1=nrm(cross(fabsf(Lc.y)>.9f?v(1,0,0):v(0,1,0),Lc)),t2=cross(Lc,t1);
  V Rf=nrm(v(-sinf(A)*.9f,-.12f,.65f));float ray=doux?.44f:.035f;int S=doux?14:3,w=W*AA;
  #pragma omp parallel for schedule(dynamic,8)
  for(int y=0;y<HT;y++)for(int x=0;x<W;x++){float c[3]={0,0,0};
    for(int sy=0;sy<AA;sy++)for(int sx=0;sx<AA;sx++){H*o=&B[(y*AA+sy)*w+x*AA+sx];unsigned s=((y*AA+sy)*w+x*AA+sx)*2654435761u+99;rs(&s);rs(&s);
      if(!o->m){float ux=(x+.5f)/W-.5f,uy=(y+.5f)/HT-.5f;float k=expf(-(ux*ux*3.2f+uy*uy*2.2f)*1.6f);float lb=.021f+.030f*k;c[0]+=lb*.86f;c[1]+=lb*.93f;c[2]+=lb*1.12f;continue;}
      float dif=0,sp=0;V V0=mul(o->vd,-1);float off=rf(&s);
      for(int i=0;i<S;i++){float rr=ray*sqrtf((i+rf(&s))/S),ph=6.2832f*(i*.618034f+off);V l=nrm(add(Lc,add(mul(t1,rr*cosf(ph)),mul(t2,rr*sinf(ph)))));l=tourne(l,rot);
        float nl=dot(o->n,l);if(nl<=0)continue;if(!ombre(o->p,o->n,l))continue;dif+=nl;V hv=nrm(add(l,V0));float nh=fmaxf(dot(o->n,hv),0),fr=.04f+.96f*powf(1-fmaxf(dot(hv,V0),0),5);
        float e=o->m==5?14:o->m>1?900:26;sp+=(e+8)*.04f*powf(nh,e)*fr*nl;}
      dif/=S;sp/=S;float alb[3]={.70f,.595f,.52f};
      if(o->m==1){float a=.75f*o->lv,b=.62f*o->so,le[3]={.56f,.36f,.33f},so[3]={.20f,.15f,.12f};for(int k=0;k<3;k++){alb[k]+=(le[k]-alb[k])*a;alb[k]+=(so[k]-alb[k])*b;}}
      if(o->m==2){alb[0]=.74f;alb[1]=.72f;alb[2]=.70f;}if(o->m==3){alb[0]=.16f;alb[1]=.13f;alb[2]=.10f;}if(o->m==5){alb[0]=.115f;alb[1]=.078f;alb[2]=.058f;}if(o->m==4)alb[0]=alb[1]=alb[2]=.012f;
      float amb=.030f*o->ao*(.45f+.55f*fmaxf(dot(o->n,V0),0))*(.8f+.3f*o->n.y),re=0;if(refl){V l=tourne(Rf,rot);float nl=.5f+.5f*dot(o->n,l);re=.26f*nl*nl*o->ao*(.35f+.65f*cl((1-cosf(A))*.8f+.25f,0,1));}
      for(int k=0;k<3;k++){float key[3]={1.f,.965f,.90f},am[3]={.85f,.95f,1.15f};c[k]+=alb[k]*(1.22f*dif*key[k]+amb*am[k]+re)+1.0f*sp*key[k]*(o->m==5?1.1f:o->m>1?1.6f:.55f);}}
    unsigned char*q=out+y*stride+x*3;unsigned s=(y*W+x)*7919u+3;rs(&s);rs(&s);
    for(int k=0;k<3;k++)q[k]=(unsigned char)cl(srgb(courbe(c[k]/(AA*AA)))*255+rf(&s),0,255);}}
static void ppm(const char*f,unsigned char*b,int w,int h){FILE*o=fopen(f,"wb");fprintf(o,"P6\n%d %d\n255\n",w,h);fwrite(b,1,(size_t)w*h*3,o);fclose(o);}
int main(int n,char**a){grille();
  if(!strcmp(a[1],"planches")){vue(0);int hs[4]={-35,0,35,60};unsigned char*b=malloc((size_t)W*5*HT*3*3);char f[300];
    for(int hi=0;hi<4;hi++)for(int d=0;d<2;d++)for(int r=0;r<2;r++){memset(b,0,(size_t)W*5*HT*3*3);
      for(int i=0;i<13;i++)rendu(i*15,hs[hi],d,r,0,b+((i/5)*HT*W*5+(i%5)*W)*3,W*5*3);
      snprintf(f,300,"%s/h%d-%s-%s.ppm",a[2],hi,d?"douce":"dure",r?"reflecteur":"seule");ppm(f,b,W*5,HT*3);}
    return 0;}
  float rot=n>6?atof(a[6])*.0174533f:0;if(n>7){W=atoi(a[7]);HT=W*5/4;}vue(rot);unsigned char*b=malloc((size_t)W*HT*3);rendu(atof(a[2]),atof(a[3]),atoi(a[4]),atoi(a[5]),rot,b,W*3);ppm(a[1],b,W,HT);return 0;}
