#include <crypto/p521.h>
#include <chrono>
#include <cstdio>
#include <fstream>
#include <string>
#include <vector>
static std::vector<unsigned char> hx(const std::string& s){std::vector<unsigned char> o; if(s=="-")return o; for(size_t i=0;i+1<s.size();i+=2)o.push_back(std::stoi(s.substr(i,2),nullptr,16)); return o;}
int main(int argc,char**argv){
  std::ifstream f(argv[1]); std::string m,s,p; int want,i=0,bad=0; std::string bits;
  std::vector<unsigned char> M4,S4,P4;
  while(f>>m>>s>>p>>want){auto M=hx(m),S=hx(s),P=hx(p); bool got=p521::VerifySchnorr(M,S,P); bits+=got?'1':'0'; if(got!=(bool)want)bad++; if(i==4){M4=M;S4=S;P4=P;} i++;}
  printf("vectors=%d mismatches=%d results=%s\n",i,bad,bits.c_str());
  auto t=std::chrono::steady_clock::now(); int ok=0; for(int k=0;k<1000;k++) ok+=p521::VerifySchnorr(M4,S4,P4);
  double ms=std::chrono::duration<double,std::milli>(std::chrono::steady_clock::now()-t).count();
  printf("vector4 x1000 ok=%d total_ms=%.1f per_check_us=%.1f\n",ok,ms,ms);
}
