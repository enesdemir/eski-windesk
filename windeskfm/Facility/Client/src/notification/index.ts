export interface Strategy {
    name: string;
    execute: (payload:any) => void;
}

export class StrategyManager {
    static _strategies: Strategy[] = [];
    static addStrategy(strategy: Strategy){
        StrategyManager._strategies.push(strategy);
    }

    static getStrategy(name: string){
        return StrategyManager._strategies.find(strategy => strategy.name === name);
    }
}

import Deneme1 from "./strategies/deneme1.strategy"
import Deneme2 from "./strategies/deneme2.strategy"

StrategyManager.addStrategy(new Deneme1());
StrategyManager.addStrategy(new Deneme2());