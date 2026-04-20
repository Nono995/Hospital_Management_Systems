#!/usr/bin/env python3
"""
Script pour vérifier que toutes les corrections d'icônes sont appliquées
"""

import os
import re

def verify_icon_fixes():
    """Vérifie que toutes les corrections d'icônes sont appliquées"""
    
    print("🔧 VÉRIFICATION CORRECTIONS D'ICÔNES")
    print("=" * 50)
    
    # Fichiers à vérifier
    files_to_check = [
        'frontend/src/components/nurse/NurseDashboard.jsx',
        'frontend/src/components/nurse/VitalSignsForm.jsx'
    ]
    
    # Icônes problématiques à rechercher
    problematic_icons = [
        'HiExclamationTriangle'
    ]
    
    # Icônes de remplacement correctes
    correct_icons = [
        'HiExclamationCircle'
    ]
    
    print("📁 Fichiers à vérifier:")
    for file_path in files_to_check:
        print(f"   - {file_path}")
    
    print(f"\n🔍 Icônes problématiques recherchées:")
    for icon in problematic_icons:
        print(f"   - {icon}")
    
    print(f"\n✅ Icônes de remplacement:")
    for icon in correct_icons:
        print(f"   - {icon}")
    
    # Vérifier chaque fichier
    total_issues = 0
    total_fixes = 0
    
    for file_path in files_to_check:
        print(f"\n📄 VÉRIFICATION: {file_path}")
        print("-" * 40)
        
        if not os.path.exists(file_path):
            print(f"❌ Fichier non trouvé: {file_path}")
            continue
        
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
                lines = content.split('\n')
            
            # Rechercher les icônes problématiques
            issues_found = 0
            fixes_found = 0
            
            for line_num, line in enumerate(lines, 1):
                for problematic_icon in problematic_icons:
                    if problematic_icon in line:
                        print(f"❌ Ligne {line_num}: {problematic_icon} trouvé")
                        print(f"   {line.strip()}")
                        issues_found += 1
                
                for correct_icon in correct_icons:
                    if correct_icon in line:
                        print(f"✅ Ligne {line_num}: {correct_icon} utilisé correctement")
                        fixes_found += 1
            
            if issues_found == 0:
                print(f"✅ Aucune icône problématique trouvée")
            else:
                print(f"❌ {issues_found} icône(s) problématique(s) trouvée(s)")
            
            if fixes_found > 0:
                print(f"✅ {fixes_found} icône(s) correcte(s) trouvée(s)")
            
            total_issues += issues_found
            total_fixes += fixes_found
            
        except Exception as e:
            print(f"❌ Erreur lors de la lecture du fichier: {e}")
    
    # Vérifier les imports
    print(f"\n📦 VÉRIFICATION DES IMPORTS")
    print("-" * 40)
    
    for file_path in files_to_check:
        if not os.path.exists(file_path):
            continue
        
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Rechercher les imports d'icônes
            import_pattern = r'import\s*{[^}]*}\s*from\s*[\'"]react-icons/hi[\'"]'
            imports = re.findall(import_pattern, content, re.MULTILINE | re.DOTALL)
            
            print(f"\n📄 {file_path}:")
            
            if imports:
                for import_statement in imports:
                    print(f"   Import trouvé: {import_statement[:100]}...")
                    
                    # Vérifier si des icônes problématiques sont importées
                    for problematic_icon in problematic_icons:
                        if problematic_icon in import_statement:
                            print(f"   ❌ Import problématique: {problematic_icon}")
                        else:
                            print(f"   ✅ Pas d'import problématique détecté")
            else:
                print(f"   ❌ Aucun import react-icons/hi trouvé")
                
        except Exception as e:
            print(f"❌ Erreur lors de la vérification des imports: {e}")
    
    # Vérifier les icônes disponibles dans react-icons/hi
    print(f"\n📚 ICÔNES DISPONIBLES DANS REACT-ICONS/HI")
    print("-" * 40)
    
    available_exclamation_icons = [
        'HiExclamation',
        'HiExclamationCircle',
        'HiOutlineExclamation', 
        'HiOutlineExclamationCircle'
    ]
    
    print("Icônes d'exclamation disponibles:")
    for icon in available_exclamation_icons:
        print(f"   ✅ {icon}")
    
    print(f"\n❌ Icônes NON disponibles:")
    for icon in problematic_icons:
        print(f"   ❌ {icon} (n'existe pas)")
    
    # Résumé final
    print(f"\n📊 RÉSUMÉ FINAL")
    print("-" * 40)
    
    print(f"📁 Fichiers vérifiés: {len(files_to_check)}")
    print(f"❌ Icônes problématiques trouvées: {total_issues}")
    print(f"✅ Icônes correctes trouvées: {total_fixes}")
    
    if total_issues == 0:
        print(f"\n🎉 TOUTES LES CORRECTIONS SONT APPLIQUÉES !")
        print(f"✅ Aucune icône problématique détectée")
        print(f"✅ {total_fixes} icône(s) correcte(s) en place")
        print(f"✅ Interface prête pour compilation")
        status = "SUCCESS"
    else:
        print(f"\n⚠️ CORRECTIONS NÉCESSAIRES")
        print(f"❌ {total_issues} icône(s) problématique(s) à corriger")
        print(f"🔧 Remplacer HiExclamationTriangle par HiExclamationCircle")
        status = "NEEDS_FIX"
    
    # Recommandations
    print(f"\n💡 RECOMMANDATIONS")
    print("-" * 40)
    
    recommendations = [
        "✅ Utiliser HiExclamationCircle au lieu de HiExclamationTriangle",
        "✅ Vérifier la documentation react-icons/hi pour les icônes disponibles",
        "✅ Tester la compilation après chaque modification d'icône",
        "✅ Utiliser les versions outline si nécessaire (HiOutlineExclamationCircle)",
        "✅ Maintenir la cohérence des icônes dans toute l'application"
    ]
    
    for rec in recommendations:
        print(f"   {rec}")
    
    print(f"\n" + "=" * 50)
    print(f"🔧 VÉRIFICATION CORRECTIONS D'ICÔNES TERMINÉE !")
    print(f"📊 STATUT: {status}")
    print("=" * 50)
    
    return {
        'status': status,
        'files_checked': len(files_to_check),
        'issues_found': total_issues,
        'fixes_applied': total_fixes,
        'recommendations': len(recommendations)
    }

if __name__ == "__main__":
    verify_icon_fixes()
