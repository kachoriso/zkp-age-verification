pragma circom 2.0.0;
include "node_modules/circomlib/circuits/comparators.circom";

template AgeCheck() {
    signal input birthYear;
    signal input currentYear;
    
    component gte = GreaterEqThan(16);
    gte.in[0] <== currentYear - birthYear;
    gte.in[1] <== 20;

    gte.out === 1;
}

component main = AgeCheck();